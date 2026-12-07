import { IonPage } from "@ionic/react";
import { createContext, ReactNode, useContext } from "react";

// Ionic animates the route's ion-page element. Content (controllers/Content.tsx) shows a loading
// skeleton first and the page afterwards; when both were separate <IonPage>s, the router outlet
// animated the skeleton page and then the page was replaced by another one, so navigating
// "redrew" over several screens (very visible with the iOS slide transition).
// Content now renders the single <IonPage> of the route and pages inside it use <Page>,
// which then renders only its children. Outside Content, <Page> is a normal <IonPage>.
export const InsidePage = createContext(false);

export const Page = ({ children }: { children?: ReactNode }) => (useContext(InsidePage) ? <>{children}</> : <IonPage>{children}</IonPage>);
