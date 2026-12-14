import { IonBackButton, IonButtons, IonContent } from "@ionic/react";
import { memo } from "react";

import { Copyable, Header, ItemGroup, ItemLink, Refresher } from "@/components/ui/Design";
import { Page } from "@/components/ui/Page";
import { doesManageUser } from "@/utils";
import { UserApi, UserContact } from "@/utils/api";
import { Session } from "@/utils/storage";
import { useTranslation } from "react-i18next";
import Content, { RenderComponent } from "../controllers/Content";

// contact is optional: hidden members and older API versions answer 404
const fetchContent = ({ user_id }: { user_id: string }) => Promise.all([UserApi.detail(+user_id), UserApi.contact(+user_id).catch(() => null)]);

export default () => <Content Render={UserDetail} fetchContent={fetchContent} />;

const emails = (value: string | null) => (value ?? "").split(/[\s,;]+/).filter((email) => email.includes("@"));

const ContactLink = ({ label, href, text }: { label: string; href: string; text: string }) => (
  <>
    <h4>{label}</h4>
    <p>
      <a href={href} className="text-primary underline">
        {text}
      </a>
    </p>
  </>
);

const Contact = ({ contact }: { contact: UserContact }) => {
  const { t } = useTranslation();
  const address = [contact.address, [contact.postal_code, contact.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const phones = [
    [t("profile.phone"), contact.phone],
    [t("profile.phoneHome"), contact.phone_home],
    [t("profile.phoneWork"), contact.phone_work],
  ].filter(([, phone]) => phone);

  if (!emails(contact.email).length && !phones.length && !address) {
    return null;
  }

  return (
    <ItemGroup title={t("profile.contacts")}>
      {phones.map(([label, phone]) => (
        <>
          <ContactLink key={label} label={label!} href={`tel:${phone!.replace(/[^\d+]/g, "")}`} text={phone!} />
          <br />
        </>
      ))}
      {emails(contact.email).map((email) => (
        <>
          <ContactLink key={email} label={t("profile.email")} href={`mailto:${email}`} text={email} />
          <br />
        </>
      ))}
      {address && (
        <>
          <h4>{t("profile.address")}</h4>
          <Copyable text={address} />
        </>
      )}
    </ItemGroup>
  );
};

export const UserDetail: RenderComponent<typeof fetchContent> = memo(({ content: [content, contact], onUpdate }) => {
  const { t } = useTranslation();
  const advancedOptions = Session.getRawState().policies.adm_small || Session.getRawState().policies.mng_big;

  return (
    <Page>
      <Header title={t("users.detail.title")}>
        <IonButtons slot="start">
          <IonBackButton defaultHref="/tabs/users" />
        </IonButtons>
      </Header>
      <IonContent>
        <Refresher onUpdate={onUpdate} />
        <ItemGroup>
          <h2 className="text-2xl">
            {content.name} {content.surname}
          </h2>
        </ItemGroup>
        {contact && <Contact contact={contact} />}
        <ItemGroup title={t("profile.chip")}>
          <h4>{t("profile.regNumber")}</h4>
          <Copyable text={content.reg || "-"} />
          <br />
          <h4>{t("profile.chipNumber")}</h4>
          <Copyable text={`${content.si_chip || "-"}`} />
        </ItemGroup>
        <hr />
        <ItemLink routerLink={`/tabs/users/${content.user_id}/races`}>{t("users.races.title")}</ItemLink>
        {(advancedOptions || doesManageUser(content.user_id)) && <ItemLink routerLink={`/tabs/users/${content.user_id}/profile`}>{t("users.profile.title")}</ItemLink>}
        {advancedOptions && (
          <>
            <ItemLink routerLink={`/tabs/users/${content.user_id}/notify`}>{t("users.notify.title")}</ItemLink>
            <ItemLink routerLink={`/tabs/users/${content.user_id}/devices`}>{t("users.devices.title")}</ItemLink>
          </>
        )}
      </IonContent>
    </Page>
  );
});
