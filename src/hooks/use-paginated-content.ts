import { createRef, useEffect, useLayoutEffect, useRef, useState } from "react";
import { preserveRichTextPageBreaks, richTextPageBreakDelimiter } from "../ui/rich-text-page-break";
import {
  parseRichTextTable,
  richTextTableBlockRegex,
  type RichTextTableBlock,
} from "../ui/rich-text-table-parser";
import { dropLast } from "../utils/array";

//------------------------------------------------------------------------------
// Table Page Attempt
//------------------------------------------------------------------------------

type TablePageAttempt = {
  end: number;
  start: number;
  table: RichTextTableBlock;
};

//------------------------------------------------------------------------------
// Use Paginated Content
//------------------------------------------------------------------------------

export default function usePaginatedContent(
  content: string,
  onPageCountChange: (count: number | undefined, firstPageOverflow: boolean) => void,
  options: { firstPageReserved: boolean },
) {
  const changePageCountRef = useRef(onPageCountChange);
  const contentRef = useRef("");

  const [pages, setPages] = useState<
    {
      ref: React.RefObject<HTMLDivElement | null>;
      tableAttempt?: TablePageAttempt;
      text: string;
      textTemp: string;
    }[]
  >(
    options.firstPageReserved
      ? [
          { ref: createRef<HTMLDivElement>(), text: "", textTemp: "" },
          { ref: createRef<HTMLDivElement>(), text: "", textTemp: "" },
        ]
      : [{ ref: createRef<HTMLDivElement>(), text: "", textTemp: "" }],
  );

  useLayoutEffect(() => {
    changePageCountRef.current = onPageCountChange;
  }, [onPageCountChange]);

  useLayoutEffect(() => {
    changePageCountRef.current(undefined, false);
    contentRef.current = preserveRichTextPageBreaks(content);
    setPages(
      options.firstPageReserved
        ? [
            { ref: createRef<HTMLDivElement>(), text: "", textTemp: "" },
            { ref: createRef<HTMLDivElement>(), text: "", textTemp: "" },
          ]
        : [{ ref: createRef<HTMLDivElement>(), text: "", textTemp: "" }],
    );
  }, [content, options.firstPageReserved]);

  useEffect(() => {
    let animationFrame = 0;
    const setPagesOnNextFrame = (nextPages: typeof pages, nextContent: string) => {
      animationFrame = requestAnimationFrame(() => {
        contentRef.current = nextContent;
        setPages(nextPages);
      });
    };

    const lastPage = pages[pages.length - 1]!;
    const element = lastPage.ref.current;
    if (!element) {
      changePageCountRef.current(undefined, false);
      return;
    }
    const overflow = element.scrollHeight > element.clientHeight;

    const tableAttempt = lastPage.tableAttempt;
    if (tableAttempt) {
      const { end, start, table } = tableAttempt;
      const finishPage = (textTemp: string) => ({
        ...lastPage,
        tableAttempt: undefined,
        text: lastPage.text + textTemp,
        textTemp: "",
      });

      if (!overflow) {
        if (end < table.rows.length) {
          const nextAttempt = { ...tableAttempt, end: end + 1 };
          setPagesOnNextFrame(
            [
              ...dropLast(pages),
              {
                ...lastPage,
                tableAttempt: nextAttempt,
                textTemp: formatTableFragment(nextAttempt),
              },
            ],
            contentRef.current,
          );
        } else {
          setPagesOnNextFrame(
            [...dropLast(pages), finishPage(lastPage.textTemp)],
            contentRef.current,
          );
        }
        return;
      }

      if (end > start + 1) {
        const fitting = { ...tableAttempt, end: end - 1 };
        const nextAttempt = { ...tableAttempt, start: fitting.end };
        setPagesOnNextFrame(
          [
            ...dropLast(pages),
            finishPage(formatTableFragment(fitting)),
            createTablePage(nextAttempt),
          ],
          contentRef.current,
        );
        return;
      }

      if (pages.length === 1 || lastPage.text.trim()) {
        setPagesOnNextFrame(
          [...dropLast(pages), finishPage(""), createTablePage(tableAttempt)],
          contentRef.current,
        );
        return;
      }

      // An oversized row keeps its own page. Advance even if it cannot fit there.
      if (end < table.rows.length) {
        const nextAttempt = { ...tableAttempt, end: end + 1, start: end };
        setPagesOnNextFrame(
          [...dropLast(pages), finishPage(lastPage.textTemp), createTablePage(nextAttempt)],
          contentRef.current,
        );
      } else {
        const remaining = contentRef.current.startsWith(richTextPageBreakDelimiter)
          ? contentRef.current.slice(richTextPageBreakDelimiter.length)
          : contentRef.current;
        const nextPages = [...dropLast(pages), finishPage(lastPage.textTemp)];
        if (remaining.trim()) nextPages.push({ ref: createRef(), text: "", textTemp: "" });
        setPagesOnNextFrame(nextPages, remaining.trim() ? remaining : "");
      }
      return;
    }

    if (overflow) {
      // We need to split the text we are trying to fit in the page in two.
      // If the page already has some text that fits, we don't need to do a
      // hard split. Otherwise, a big, unbreakable word needs to be split even
      // if it doesn't contain any spaces. On the first page, never hard split
      // as there is other stuff that can cause an overflow.
      const hardSplit = !lastPage.text && pages.length > 1;
      let [left, right] = split(lastPage.textTemp, hardSplit);
      if (!left) [left, right] = [right, ""];

      if (!left && !contentRef.current)
        return changePageCountRef.current(pages.length, getFirstPageOverflow(pages));

      if (right) {
        setPagesOnNextFrame(
          [...dropLast(pages), { ...lastPage, textTemp: left }],
          right + contentRef.current,
        );
      } else {
        const pendingText = lastPage.textTemp + contentRef.current;
        const pageBreakIndex = pendingText.indexOf(richTextPageBreakDelimiter);
        const beforePageBreak =
          pageBreakIndex < 0 ? pendingText : pendingText.slice(0, pageBreakIndex);
        const textTemp = beforePageBreak.slice(0, findNextTable(beforePageBreak)?.index);
        const nextContent = pendingText.slice(textTemp.length);

        setPagesOnNextFrame(
          [
            ...dropLast(pages),
            { ...lastPage, textTemp: "" },
            { ref: createRef(), text: "", textTemp },
          ],
          nextContent,
        );
      }
    } else if (contentRef.current.length) {
      const pageBreakIndex = contentRef.current.indexOf(richTextPageBreakDelimiter);

      if (pageBreakIndex === 0) {
        const nextContent = contentRef.current.slice(richTextPageBreakDelimiter.length);
        const finishedPage = {
          ...lastPage,
          text: lastPage.text + lastPage.textTemp,
          textTemp: "",
        };

        if (nextContent) {
          setPagesOnNextFrame(
            [...dropLast(pages), finishedPage, { ref: createRef(), text: "", textTemp: "" }],
            nextContent,
          );
        } else {
          setPagesOnNextFrame([...dropLast(pages), finishedPage], "");
        }
      } else {
        const pendingText =
          pageBreakIndex < 0 ? contentRef.current : contentRef.current.slice(0, pageBreakIndex);
        const nextTable = findNextTable(pendingText);
        if (nextTable?.index === 0) {
          const tableAttempt = { end: 2, start: 1, table: nextTable.table };
          setPagesOnNextFrame(
            [
              ...dropLast(pages),
              {
                ...lastPage,
                tableAttempt,
                text: lastPage.text + lastPage.textTemp,
                textTemp: formatTableFragment(tableAttempt),
              },
            ],
            contentRef.current.slice(nextTable.length),
          );
          return;
        }

        const nextTextTemp = pendingText.slice(0, nextTable?.index);
        const nextContent = contentRef.current.slice(nextTextTemp.length);

        setPagesOnNextFrame(
          [
            ...dropLast(pages),
            {
              ...lastPage,
              text: lastPage.text + lastPage.textTemp,
              textTemp: nextTextTemp,
            },
          ],
          nextContent,
        );
      }
    } else {
      changePageCountRef.current(pages.length, getFirstPageOverflow(pages));
    }

    return () => cancelAnimationFrame(animationFrame);
  }, [pages]);

  return pages;
}

//------------------------------------------------------------------------------
// Find Next Table
//------------------------------------------------------------------------------

function findNextTable(text: string) {
  const regex = new RegExp(richTextTableBlockRegex.source, "gm");
  for (const match of text.matchAll(regex)) {
    const table = parseRichTextTable(match[0]);
    if (table) return { index: match.index, length: match[0].length, table };
  }
  return undefined;
}

//------------------------------------------------------------------------------
// Create Table Page
//------------------------------------------------------------------------------

function createTablePage(tableAttempt: TablePageAttempt) {
  return {
    ref: createRef<HTMLDivElement>(),
    tableAttempt,
    text: "",
    textTemp: formatTableFragment(tableAttempt),
  };
}

//------------------------------------------------------------------------------
// Format Table Fragment
//------------------------------------------------------------------------------

function formatTableFragment({ end, start, table }: TablePageAttempt) {
  const title = start === 1 && table.name ? ` ${table.name}` : "";
  const layout = table.alignments
    .map((alignment, index) => {
      const left = alignment === "center" ? ":" : "";
      const right = alignment === "left" ? "" : ":";
      const flex = table.flex_columns[index] ? "*" : "";
      return `${left}---${right}${flex}`;
    })
    .join(" || ");
  const [header] = table.rows;
  const rows = table.rows.slice(start, end).map((row) => row.join(" || "));
  return [`:::table${title}`, header!.join(" || "), layout, ...rows, ":::"].join("\n");
}

//------------------------------------------------------------------------------
// Get First Page Overflow
//------------------------------------------------------------------------------

function getFirstPageOverflow(pages: { ref: React.RefObject<HTMLDivElement | null> }[]): boolean {
  const element = pages[0]?.ref.current;
  return element ? element.scrollHeight > element.clientHeight : false;
}

//------------------------------------------------------------------------------
// Split
//------------------------------------------------------------------------------

function split(text: string, hardSplit: boolean): [string, string] {
  let index: number = -1;
  const center = Math.ceil(text.length / 2);

  index = findCenterMostSplitIndex(text, center, /[ \n\t]/);
  if (index === -1 && !hardSplit) return [text, ""];
  // if (index === -1) index = findCenterMostSplitIndex(text, center, /\r/);
  // if (index === -1) index = findCenterMostSplitIndex(text, center, /\s/);
  if (index === -1) index = center;
  return [text.slice(0, index), text.slice(index)];
}

//------------------------------------------------------------------------------
// Find Center Most Split Index
//------------------------------------------------------------------------------

function findCenterMostSplitIndex(text: string, center: number, regex: RegExp): number {
  let left = center - 1;
  let right = center;

  while (0 <= left || right < text.length) {
    if (regex.test(text[right] ?? "")) return right;
    if (regex.test(text[left] ?? "")) return left;
    left--;
    right++;
  }

  return -1;
}
