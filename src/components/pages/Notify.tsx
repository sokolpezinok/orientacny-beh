import { IonButton, IonButtons, IonCheckbox, IonContent, IonIcon } from "@ionic/react";
import { save } from "ionicons/icons";
import { Capacitor } from "@capacitor/core";
import { memo, useState } from "react";
import { useTranslation } from "react-i18next";

import { Drawer, Header, Input, ItemGroup, SmallError, SmallWarning, Spacing, Toggle } from "@/components/ui/Design";
import { useModal } from "@/components/ui/Modals";
import { UserApi, UserNotify as UserNotifyType } from "@/utils/api";
import { isWebPushTestMode } from "@/utils/firebase";
import { Notifications } from "@/utils/notify";
import { flagsToMask } from "@/utils/notifyForm";
import { Session, Storage } from "@/utils/storage";
import { InputChangeEventDetail, IonInputCustomEvent, IonToggleCustomEvent, ToggleChangeEventDetail } from "@ionic/core";
import { Store } from "pullstate";
import Content, { RenderComponent, StatefulForm, useStatefulForm } from "../controllers/Content";
import { Page } from "@/components/ui/Page";

export default () => <Content Render={Notify} fetchContent={UserApi.notify} />;

const Notify: RenderComponent<typeof UserApi.notify> = memo(({ content }) => {
  const { t } = useTranslation();
  const { actionFeedbackModal } = useModal();
  const formRef = useStatefulForm();

  const handleSubmit = actionFeedbackModal(async (readonly: any) => {
    // data and readonly behaves very weirdly

    if (readonly.email.length === 0 && readonly.notify_type.find((child: any) => child.id === 1).value) {
      throw t("notify.fillEmail");
    }
    // data is needed to clone, because changing it will change pullstate state
    const data = structuredClone(readonly);

    // but cloning data will weirdly cast objects to numbers, so we need to read values from readonly
    // race_event_types exists only with the new API
    const maskKeys = ["notify_type", "race_types", "rankings", "send_changes_data", "send_finances_data"];
    if (readonly.race_event_types) maskKeys.push("race_event_types");
    for (const key of maskKeys) {
      data[key] = flagsToMask(readonly[key]);
    }

    await UserApi.notify_update(data);
    return t("notify.notifyUpdateSuccess");
  }, t("notify.notifyUpdateError"));

  return (
    <Page>
      <Header defaultHref="/tabs/settings" title={t("notify.title")}>
        <IonButtons slot="end">
          <IonButton onClick={() => formRef.current?.submit()}>
            <IonIcon slot="icon-only" icon={save} />
          </IonButton>
        </IonButtons>
      </Header>
      <IonContent>
        <StatefulForm Render={NotifyForm} content={content} onSubmit={handleSubmit} />
      </IonContent>
    </Page>
  );
});

export const NotifyForm = ({ store }: { store: Store<UserNotifyType> }) => {
  const { t } = useTranslation();
  const state = store.useState();
  const { actionFeedbackModal } = useModal();
  const formRef = useStatefulForm();

  const allowNotify = Storage.useStorage((s) => s.preferences.activeNotify);
  const [testToken, setTestToken] = useState<string>();

  const registerNotify = actionFeedbackModal(async (event: any, permission?: Promise<string>) => {
    try {
      if (event.target.checked) {
        await permission;
        const token = await Notifications.register({ applyDefaults: true });
        if (isWebPushTestMode) setTestToken(token);
        // the server may have applied defaults; reload so a later Save does not overwrite them
        // registration already succeeded, so a failed reload must not undo the toggle
        try {
          const fresh = await UserApi.notify();
          store.replace(fresh);
          formRef.current?.acceptChanges();
        } catch (reloadError) {
          console.warn("Reloading notification settings after enabling push failed", reloadError);
        }
      } else {
        await Notifications.unregister();
      }
    } catch (error) {
      // when an error is thrown, undo toggle check
      event.target.checked = !event.target.checked;
      // display error modal
      throw error;
    }
  }, t("notify.permissionChangeError"));

  const handleNotify = (event: any) => {
    // Safari (iOS) asks for notification permission only directly within the tap,
    // not after the loading overlay of actionFeedbackModal
    const askNow = event.target.checked && !Capacitor.isNativePlatform() && "Notification" in window && Notification.permission === "default";
    registerNotify(event, askNow ? Notification.requestPermission() : undefined);
  };

  const handleChange = (event: IonInputCustomEvent<InputChangeEventDetail> | IonToggleCustomEvent<ToggleChangeEventDetail>) => {
    const { name } = event.target;
    // IonToggle's `value` is its static form value ("on"); its state is `checked`
    const value = "checked" in event.detail ? event.detail.checked : event.target.value;

    store.update((s) => {
      (s as any)[name] = value;
    });
  };

  const Checkboxes = ({ content, name }: { content: { id: number; name: string; value: boolean }[]; name: string }) => {
    return (
      <div className="pt-2 pl-4">
        {content.map((child, index) => (
          /* workaround to https://github.com/ionic-team/ionic-docs/issues/3459 */
          // <div key={child.id} className="flex items-center" onClick={handleChange(index)}>
          //   <IonCheckbox key={child.id} checked={child.value} name={name} value={child.id} />
          //   <span className="ms-4">{child.name}</span>
          // </div>
          <IonCheckbox
            key={child.id}
            checked={child.value}
            name={name}
            onIonChange={(event) => {
              store.update((s) => {
                (s as any)[name][index].value = event.target.checked;
              });
            }}
            className="w-full"
            justify="start"
            labelPlacement="end"
          >
            {child.name}
          </IonCheckbox>
        ))}
      </div>
    );
  };

  return (
    <>
      <ItemGroup title={t("notify.thisDevice")}>
        <Drawer active={!state.notify_type.find((child) => child.id === 2)!.value && allowNotify}>
          <SmallError title={t("notify.clickToReceive")} />
          <br />
        </Drawer>
        <Toggle checked={allowNotify} onIonChange={handleNotify}>
          {t("notify.receiveOnThisDevice")}
        </Toggle>
        {testToken && (
          <Spacing>
            <p>{t("notify.webTestToken")}</p>
            <textarea readOnly value={testToken} rows={5} className="w-full font-mono text-xs" onFocus={(event) => event.target.select()} />
          </Spacing>
        )}
      </ItemGroup>
      <ItemGroup title={t("notify.notifyType")}>
        <p>{t("notify.setupNotifyGenerally")}</p>
        <Checkboxes content={state.notify_type} name="notify_type" />
        <Drawer active={state.notify_type.find((child) => child.id === 1)!.value}>
          <Input name="email" label={t("notify.notifyEmail")} type="email" value={state.email} required onIonChange={handleChange} />
        </Drawer>
      </ItemGroup>
      <ItemGroup title={t("notify.news")}>
        {/* members API sends news as push too (cron ContentNewsBlock) */}
        <Toggle name="send_news" checked={state.send_news} onIonChange={handleChange}>
          {t("notify.notifyAboutNews")}
        </Toggle>
      </ItemGroup>
      <ItemGroup title={t("notify.deadline")}>
        <Toggle name="send_races" checked={state.send_races} onIonChange={handleChange}>
          {t("notify.notifyAboutDeadline")}
        </Toggle>
        <Drawer active={state.send_races}>
          <Spacing>
            <Input
              name="days_before"
              value={state.days_before}
              label={t("notify.notifyDeadlineDaysBefore", { min: state.days_before_min, max: state.days_before_max })}
              type="number"
              required
              onIonChange={handleChange}
            />
            <p>{t("notify.notifyAboutTheseRaceTypes")}</p>
            <Checkboxes content={state.race_types} name="race_types" />
            <p>{t("notify.notifyAboutTheseRankings")}</p>
            <Checkboxes content={state.rankings} name="rankings" />
          </Spacing>
        </Drawer>
      </ItemGroup>
      {state.race_event_types && (
        <Drawer active={state.send_races || state.send_changes}>
          <ItemGroup title={t("notify.raceEventType")}>
            <Checkboxes content={state.race_event_types} name="race_event_types" />
          </ItemGroup>
        </Drawer>
      )}
      <ItemGroup title={t("notify.dateChange")}>
        <Toggle name="send_changes" checked={state.send_changes} onIonChange={handleChange}>
          {t("notify.notifyAboutDateChange")}
        </Toggle>
        <Drawer active={state.send_changes}>
          <Checkboxes content={state.send_changes_data} name="send_changes_data" />
        </Drawer>
      </ItemGroup>
      <ItemGroup title={t("notify.finances")}>
        <SmallWarning title={t("notify.sectionDoesNotSupportPushNotify")} />
        <br />
        <Toggle name="send_finances" checked={state.send_finances} onIonChange={handleChange}>
          {t("notify.notifyAboutMyBalance")}
        </Toggle>
        <Drawer active={state.send_finances}>
          <Checkboxes content={state.send_finances_data} name="send_finances_data" />
          <Drawer active={state.send_finances_data.find((child) => child.id === 1)!.value}>
            <Input label={t("notify.notifyAboutMyBalanceLimit")} name="financial_limit" value={state.financial_limit} type="number" required onIonChange={handleChange} />
          </Drawer>
        </Drawer>
      </ItemGroup>
      {(Session.getRawState().policies.regs || Session.getRawState().policies.fin) && (
        <ItemGroup title={t("notify.advanced")}>
          <SmallWarning title={t("notify.sectionDoesNotSupportPushNotify")} />
          <br />
          <Spacing>
            <Toggle name="send_internal_entry_expired" checked={state.send_internal_entry_expired} disabled={!Session.getRawState().policies.regs} onIonChange={handleChange}>
              {t("notify.notifyInternalEntryExpired")}
            </Toggle>
            <Toggle name="send_member_minus" checked={state.send_member_minus} disabled={!Session.getRawState().policies.fin} onIonChange={handleChange}>
              {t("notify.notifyMemberMinus")}
            </Toggle>
          </Spacing>
        </ItemGroup>
      )}
    </>
  );
};
