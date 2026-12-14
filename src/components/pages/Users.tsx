import { Capacitor } from "@capacitor/core";
import { IonButton, IonButtons, IonContent, IonIcon, IonItem, IonPopover, IonRippleEffect, IonSearchbar, SearchbarCustomEvent } from "@ionic/react";
import { ellipsisVertical } from "ionicons/icons";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useHistory } from "react-router-dom";

import { Header, Refresher } from "@/components/ui/Design";
import { normalize } from "@/utils";
import { UserApi } from "@/utils/api";
import { Session } from "@/utils/storage";
import Content, { RenderComponent } from "../controllers/Content";
import { Page } from "@/components/ui/Page";

export default () => <Content Render={Users} fetchContent={UserApi.list} />;

const Users: RenderComponent<typeof UserApi.list> = memo(({ content, onUpdate }) => {
  const { t } = useTranslation();
  const [table, setTable] = useState(content);
  const router = useHistory();
  // older API without members_api#20 does not send phone: keep the chip column
  const hasPhone = content.some((child) => child.phone !== undefined);

  const handleClear = () => {
    setTable(content);
  };

  const handleChange = (event: SearchbarCustomEvent) => {
    const value = normalize((event.target.value ?? "").trim());

    if (value === "") {
      handleClear();
      return;
    }

    const result = content.filter((child) => {
      return (
        normalize(child.name).includes(value) ||
        normalize(child.surname).includes(value) ||
        (child.si_chip + "").includes(value) ||
        (child.phone ?? "").replace(/\s/g, "").includes(value.replace(/\s/g, ""))
      );
    });

    setTable(result);
  };

  return (
    <Page>
      <Header title={t("users.title")}>
        {Session.getRawState().policies.mng_big && (
          <IonButtons slot="end">
            <IonButton id="ellipsis">
              <IonIcon slot="icon-only" icon={ellipsisVertical} />
            </IonButton>
            <IonPopover trigger="ellipsis" dismissOnSelect={true}>
              <IonContent>
                {/* club-wide pushes go to an FCM topic that web push tokens are not subscribed to */}
                {Capacitor.isNativePlatform() && <IonItem routerLink="/tabs/users/notify">{t("users.notify.title")}</IonItem>}
                <IonItem routerLink="/tabs/users/statistics">{t("users.statistics.title")}</IonItem>
              </IonContent>
            </IonPopover>
          </IonButtons>
        )}
      </Header>
      <div className="bg-background">
        <IonSearchbar placeholder={t("users.searchTutorial")} onIonInput={handleChange} onIonClear={handleClear} />
      </div>
      <IonContent>
        <Refresher onUpdate={onUpdate} />
        <table className="table">
          <thead>
            <tr>
              <th>{t("profile.name")}</th>
              <th>{t("profile.surname")}</th>
              <th>{hasPhone ? t("profile.phone") : t("profile.chipNumber")}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {table.map((child) => (
              <tr key={child.user_id} className="ion-activatable relative" onClick={() => router.push(`/tabs/users/${child.user_id}`, child)}>
                <td>{child.name}</td>
                <td>{child.surname}</td>
                <td>
                  {!hasPhone ? (
                    child.si_chip
                  ) : child.phone ? (
                    <a href={`tel:${child.phone.replace(/[^\d+]/g, "")}`} className="text-primary" onClick={(event) => event.stopPropagation()}>
                      {child.phone}
                    </a>
                  ) : (
                    "-"
                  )}
                </td>
                <td>{<IonRippleEffect />}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </IonContent>
    </Page>
  );
});
