import { IonButton, IonContent, IonIcon } from "@ionic/react";
import { trash } from "ionicons/icons";
import { memo } from "react";
import { useTranslation } from "react-i18next";

import { Header, ItemGroup, Refresher, SmallError } from "@/components/ui/Design";
import { useModal } from "@/components/ui/Modals";
import { UserApi } from "@/utils/api";
import { formatDatetime } from "@/utils/format";
import { Storage } from "@/utils/storage";
import Content, { RenderComponent } from "../controllers/Content";
import { Page } from "@/components/ui/Page";

export default () => <Content Render={Devices} fetchContent={UserApi.devices} />;

const Devices: RenderComponent<typeof UserApi.devices> = memo(({ onUpdate, content }) => {
  const { t } = useTranslation();

  return (
    <Page>
      <Header defaultHref="/tabs/settings" title={t("devices.title")} />
      <IonContent>
        <Refresher onUpdate={onUpdate} />
        <DevicesContent content={content} onUpdate={onUpdate} />
      </IonContent>
    </Page>
  );
});

export const DevicesContent: RenderComponent<typeof UserApi.devices> = ({ content, onUpdate }) => {
  const { t } = useTranslation();
  const { actionFeedbackModal, confirmModal } = useModal();
  const currentDevice = Storage.getStorage().device;

  const handleDelete = actionFeedbackModal(async (device) => {
    const result = await confirmModal(t("devices.confirmDeviceRemoval"));

    if (!result) {
      return;
    }

    await UserApi.user_device_delete(device);
    onUpdate();
    return t("devices.deviceRemovalSuccess");
  }, t("devices.deviceRemovalError"));

  if (content.length === 0) {
    return (
      <ItemGroup>
        <SmallError title={t("devices.noDeviceFound")} />
      </ItemGroup>
    );
  }

  return content.map((child) => (
    <div className="flex w-full items-center p-4" key={child.device}>
      <div className="min-w-0 flex-1">
        <h4 className="text-on-background overflow-hidden font-semibold text-ellipsis whitespace-nowrap">{child.device_name || child.device}</h4>
        {child.device === currentDevice && <span className="text-on-surface-variant">{t("devices.currentlyActive")}</span>}
        <h4>
          {t("devices.title")} {formatDatetime(child.app_last_opened)}
        </h4>
        <h4>{child.fcm_status ? t("devices.notifyActive") : t("devices.notifyInactive")}</h4>
      </div>
      <IonButton fill="clear" shape="round" className="text-error" onClick={() => handleDelete(child.device)} disabled={child.device === currentDevice}>
        <IonIcon slot="icon-only" icon={trash} />
      </IonButton>
    </div>
  ));
};
