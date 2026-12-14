import { IonButton, IonButtons, IonContent, IonIcon } from "@ionic/react";
import { save } from "ionicons/icons";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";

import { Header, Refresher } from "@/components/ui/Design";
import { UserApi } from "@/utils/api";
import Content, { RenderComponent, StatefulForm, useStatefulForm } from "../controllers/Content";
import { useModal } from "../ui/Modals";
import { ProfileForm } from "./Profile";
import { Page } from "@/components/ui/Page";

export default () => <Content Render={UserProfile} fetchContent={({ user_id }) => UserApi.user_profile(+user_id)} />;

const UserProfile: RenderComponent<typeof UserApi.user_profile> = memo(({ content, onUpdate }) => {
  const { t } = useTranslation();
  const { user_id } = useParams<{ user_id: string }>();
  const { actionFeedbackModal } = useModal();
  const formRef = useStatefulForm();

  const handleSubmit = actionFeedbackModal(async (data: Parameters<typeof UserApi.user_profile_update>[1]) => {
    await UserApi.user_profile_update(+user_id, data);
    return t("users.profile.updateSuccess");
  }, t("users.profile.updateError"));

  return (
    <Page>
      <Header title={t("users.profile.title")} defaultHref={`/tabs/users/${user_id}`}>
        <IonButtons slot="end">
          <IonButton onClick={() => formRef.current?.submit()}>
            <IonIcon slot="icon-only" icon={save} />
          </IonButton>
        </IonButtons>
      </Header>
      <IonContent>
        <Refresher onUpdate={onUpdate} />
        <StatefulForm Render={ProfileForm} content={content} onSubmit={handleSubmit} />
      </IonContent>
    </Page>
  );
});
