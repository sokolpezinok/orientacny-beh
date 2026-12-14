import { IonButton, IonButtons, IonContent, IonIcon, IonInputPasswordToggle, IonItem, IonModal, IonPopover, IonSelect, IonSelectOption } from "@ionic/react";
import { memo, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useHistory } from "react-router-dom";

import { BackButton, Checkbox, Header, Input, PrimaryButton, Select, Spacing } from "@/components/ui/Design";
import License from "@/components/ui/License";
import { locales, setLocale } from "@/i18n";
import { useModal } from "@/components/ui/Modals";
import { sort } from "@/utils";
import { GeneralApi, SystemApi } from "@/utils/api";
import { Storage } from "@/utils/storage";
import { ellipsisVertical } from "ionicons/icons";
import Content, { RenderComponent, StatelessForm } from "../controllers/Content";
import { Page } from "@/components/ui/Page";

export default () => {
  const { t } = useTranslation();
  return <Content Render={Login} fetchContent={GeneralApi.clubs} errorText={t("login.clubsLoadError")} />;
};

const Login: RenderComponent<typeof GeneralApi.clubs> = memo(({ content }) => {
  const { t } = useTranslation();

  const [showDebugClubs, setShowDebugClubs] = useState(import.meta.env.DEV);
  const [termsAccepted, setTermsAccepted] = useState(Storage.getStorage().preferences.hasAcceptedTerms);
  const [isOpen, setOpen] = useState(false);
  const locale = Storage.useStorage((s) => s.preferences.locale);

  // last used club, otherwise the club of this build (VITE_DEFAULT_CLUB, e.g. "zbm")
  const [club, setClub] = useState<string | undefined>(Storage.getStorage().club?.clubname ?? import.meta.env.VITE_DEFAULT_CLUB ?? undefined);

  const { actionFeedbackModal, confirmModal } = useModal();
  const router = useHistory();
  const licenseRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    licenseRef.current?.addEventListener("click", (event) => {
      event.stopPropagation();
      setOpen(true);
    });
  }, [licenseRef]);

  // sort clubs by fullname
  content = sort(content, (value) => value.fullname.toLowerCase());

  const handleSubmit = actionFeedbackModal(async (elements: any) => {
    if (!termsAccepted) throw t("login.acceptTerms");

    const data = {
      username: elements.username.value,
      password: elements.password.value,
      clubname: elements.clubname.value,
    };

    if (data.username === "") throw t("login.fillUsername");
    if (data.password === "") throw t("login.fillPassword");
    if (data.clubname === "") throw t("login.fillClub");

    const selectedClub = content.find((child) => child.clubname === data.clubname);

    await SystemApi.login(data);
    await Storage.updateStorage((s) => {
      s.club = selectedClub;
      s.preferences.hasAcceptedTerms = true;
      s.isLoggedIn = true;
    });

    router.push("/tabs");

    if (await confirmModal(t("login.alertSetupNotifyTitle"), t("login.alertSetupNotifyBody"))) {
      router.push("/tabs/settings/notify");
    }
  }, t("login.alertLoginError"));

  return (
    <Page>
      <div className="flex items-center justify-end gap-2 p-4">
        <IonSelect aria-label={t("settings.selectLanguage")} interface="popover" value={locale} onIonChange={(event) => setLocale(event.detail.value)} className="w-auto">
          {Object.entries(locales).map(([value, name]) => (
            <IonSelectOption key={value} value={value}>
              {name}
            </IonSelectOption>
          ))}
        </IonSelect>
        <IonButtons>
          <IonButton id="ellipsis">
            <IonIcon slot="icon-only" icon={ellipsisVertical} />
          </IonButton>
          <IonPopover trigger="ellipsis" dismissOnSelect={false}>
            <IonContent>
              <IonItem>
                <Checkbox checked={showDebugClubs} onIonChange={(event) => setShowDebugClubs(event.target.checked)}>
                  {t("login.showDebugClubs")}
                </Checkbox>
              </IonItem>
            </IonContent>
          </IonPopover>
        </IonButtons>
      </div>
      <IonContent>
        <div className="flex h-full items-center justify-center">
          <div className="flex w-full max-w-xl flex-col gap-8 p-8 lg:max-w-6xl lg:flex-row">
            <div className="flex items-center gap-8">
              <img className="w-24" src="/favicon.png" />
              <h1 className="lg:text-4xl">{import.meta.env.VITE_APP_TITLE}</h1>
            </div>
            <div className="flex-1">
              <StatelessForm onSubmit={handleSubmit}>
                <Input autocomplete="username" name="username" type="text" label={t("login.username")} required />
                <Input autocomplete="current-password" name="password" type="password" label={t("login.password")} required>
                  <IonInputPasswordToggle slot="end" />
                </Input>
                <Select name="clubname" label={t("login.club")} value={club} onIonChange={(event) => setClub(event.detail.value)} required>
                  {content
                    .filter((child) => child.is_release || showDebugClubs)
                    .map((child) => (
                      <IonSelectOption key={child.clubname} value={child.clubname}>
                        {child.fullname}
                      </IonSelectOption>
                    ))}
                </Select>
                <br />
                <Checkbox checked={termsAccepted} onIonChange={(event) => setTermsAccepted(event.target.checked)} required>
                  {t("login.iAgreeWith")}{" "}
                  <a href="#" ref={licenseRef}>
                    {t("login.withTermsOfService")}
                  </a>
                </Checkbox>
                <br />
                <PrimaryButton type="submit">{t("login.login")}</PrimaryButton>
              </StatelessForm>
            </div>
          </div>
        </div>
        <IonModal isOpen={isOpen}>
          <Header title={t("login.termsOfService")}>
            <IonButtons slot="start">
              <BackButton defaultHref="#" onClick={() => setOpen(false)} />
            </IonButtons>
          </Header>
          <IonContent>
            <Spacing innerPadding>
              <License />
            </Spacing>
          </IonContent>
        </IonModal>
      </IonContent>
    </Page>
  );
});
