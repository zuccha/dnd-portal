import { Fragment } from "react";
import { Navigate, Route as RouterRoute, Routes } from "react-router";
import PageTitle from "../navigation/page-title";
import { Route } from "../navigation/routes";
import { resourceModules } from "./body/resource-modules/resource-modules";
import SignInScreen from "./body/screens/sign-in-screen/sign-in-screen";
import SignUpScreen from "./body/screens/sign-up-screen/sign-up-screen";
import AboutPanel from "./body/screens/source-screen/panels/about/about-panel";
import CharacterSheetsRoute from "./body/screens/source-screen/panels/character-sheets/character-sheets-route";
import GuidePanel from "./body/screens/source-screen/panels/guide/guide-panel";
import HomePanel from "./body/screens/source-screen/panels/home/home-panel";
import PrintDeckPanel from "./body/screens/source-screen/panels/print-deck/print-deck-panel";
import ResourceDeckPanel from "./body/screens/source-screen/panels/resource-decks/resource-deck-panel";
import ResourceDecksRoute from "./body/screens/source-screen/panels/resource-decks/resource-decks-route";
import ResourceDetailRoute from "./body/screens/source-screen/panels/resource-detail/resource-detail-route";
import ResourcesRoute from "./body/screens/source-screen/panels/resources/resources-route";
import SourceSettingsRoute from "./body/screens/source-screen/panels/settings/source-settings-route";
import SourcesPanel from "./body/screens/source-screen/panels/sources/sources-panel";
import SourceScreen from "./body/screens/source-screen/source-screen";

//------------------------------------------------------------------------------
// App Router
//------------------------------------------------------------------------------

export default function AppRouter() {
  return (
    <>
      <PageTitle />
      <Routes>
        <RouterRoute element={<SignInScreen />} path={Route.SignIn} />
        <RouterRoute element={<SignUpScreen />} path={Route.SignUp} />
        <RouterRoute element={<SourceScreen />} path="/">
          <RouterRoute element={<HomePanel />} index />
          <RouterRoute element={<AboutPanel />} path="about" />
          <RouterRoute element={<CharacterSheetsRoute />} path="character-sheets/:sheetId?" />
          <RouterRoute element={<GuidePanel />} path="guide" />
          <RouterRoute element={<SourcesPanel />} path="sources" />
          <RouterRoute element={<SourceSettingsRoute />} path="sources/:sourceId" />
          <RouterRoute element={<PrintDeckPanel />} path="print-deck" />
          <RouterRoute element={<ResourceDecksRoute />} path="decks" />
          <RouterRoute element={<ResourceDeckPanel />} path="decks/:deckId" />
          {resourceModules.map(({ Detail, Panel, path }) => (
            <Fragment key={path}>
              <RouterRoute
                element={<ResourceDetailRoute Detail={Detail} />}
                path={`${path.slice(1)}/:resourceId`}
              />
              <RouterRoute element={<ResourcesRoute Panel={Panel} />} path={path.slice(1)} />
            </Fragment>
          ))}
          <RouterRoute element={<Navigate replace to={Route._} />} path="*" />
        </RouterRoute>
      </Routes>
    </>
  );
}

//------------------------------------------------------------------------------
