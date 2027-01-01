import { FormulaError } from "./expression";

//------------------------------------------------------------------------------
// Token
//------------------------------------------------------------------------------

export type Token = { position: number; text: string };

//------------------------------------------------------------------------------
// Tokenize Formula
//------------------------------------------------------------------------------

export function tokenize(source: string) {
  const token =
    /remaining\(\s*(["'])([a-zA-Z_]\w*)\1\s*\)|#[a-zA-Z_]\w*(?:\/[a-zA-Z_]\w*)?(?:[.:][a-zA-Z_]\w*)?|(?:@|\$self\.)?[a-zA-Z_]\w*|\d+(?:\.\d+)?|&&|\|\||==|!=|<=|>=|[()+*/%,!<>-]/y;

  const tokens: Token[] = [];
  let position = 0;
  while (position < source.length) {
    if (/\s/.test(source[position]!)) {
      position++;
      continue;
    }
    if (tokens.length >= 512) throw new FormulaError("Formula too complex", position);
    token.lastIndex = position;
    const match = token.exec(source);
    if (!match) throw new FormulaError("Unexpected character", position);
    tokens.push({ position, text: match[2] ? `remaining("${match[2]}")` : match[0] });
    position = token.lastIndex;
  }
  tokens.push({ position, text: "" });
  return tokens;
}
