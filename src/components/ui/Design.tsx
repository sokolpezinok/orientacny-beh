import {
  IonAccordion,
  IonBackButton,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonRippleEffect,
  IonSelect,
  IonSkeletonText,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToggle,
  IonToolbar,
} from "@ionic/react";
import classNames from "classnames";
import { alertCircleOutline, checkmarkCircleOutline, chevronForward, clipboardOutline, closeCircleOutline, openOutline } from "ionicons/icons";
import { ComponentProps, ComponentType, forwardRef, HTMLAttributes, MouseEvent as ReactMouseEvent, ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useModal } from "./Modals";
import { Page } from "./Page";

export function Item({ children, className, innerPadding, ...props }: ComponentProps<typeof IonItem> & { innerPadding?: boolean }) {
  return (
    <IonItem lines="full" style={Object.assign({ "--padding-start": "0" }, innerPadding || { "--inner-padding-end": "0" })} {...props}>
      <div className={classNames("w-full p-4", className)}>{children}</div>
    </IonItem>
  );
}

export function ItemGroup({ children, title, subtitle, className, ripple = false, ...props }: Omit<HTMLAttributes<HTMLDivElement>, "title"> & { title?: string; subtitle?: string; ripple?: boolean }) {
  // <div className={classNames("p-4", border && "border-outline-variant border-b")}></div>
  return (
    <div className={classNames("p-4", ripple && "ion-activatable pointer relative", className)} {...props}>
      {ripple && <IonRippleEffect />}
      {(title || subtitle) && (
        <div className="mb-2">
          <h4 className="text-on-background font-semibold">{title}</h4>
          <p>{subtitle}</p>
        </div>
      )}
      {children}
    </div>
  );
}

export function Accordion({ children, title, subtitle }: { children: ReactNode; title?: string; subtitle?: string }) {
  return (
    <IonAccordion>
      <Item slot="header" innerPadding>
        <h4 className="text-on-background font-semibold">{title}</h4>
        <p>{subtitle}</p>
      </Item>
      <div slot="content" className="border-outline-variant border-b px-4 pb-4">
        {children}
      </div>
    </IonAccordion>
  );
}

export function Spacing({ children, innerPadding, topPadding, className, ...props }: HTMLAttributes<HTMLDivElement> & { innerPadding?: boolean; topPadding?: boolean }) {
  return (
    <div className={classNames("flex flex-col gap-y-4", innerPadding && "p-4", topPadding && "pt-4", className)} {...props}>
      {children}
    </div>
  );
}

export function ReadMore({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  return (
    <>
      <div ref={ref} className={expanded ? "" : "line-clamp-4"}>
        {children}
      </div>
      {/* display only first time and if text has has been clamped (height was is hardcoded) */}
      {!expanded && ref.current && ref.current.getBoundingClientRect().height >= 96 && (
        <Anchor className="block" onClick={() => setExpanded(true)} textOnly>
          {t("basic.readMore")}
        </Anchor>
      )}
    </>
  );
}

// IonBackButton renders a real clickable element and does forward a click
// listener at runtime, but @ionic/react's own Props type for it omits
// `onClick` entirely. Widen the component's own type once here instead of
// casting to `any` at every call site.
export const BackButton = IonBackButton as ComponentType<ComponentProps<typeof IonBackButton> & { onClick?: (event: ReactMouseEvent) => void }>;

export function Header({ children, defaultHref, title }: { children?: ReactNode; defaultHref?: string; title: string }) {
  return (
    <IonHeader>
      <IonToolbar>
        {defaultHref && (
          <IonButtons slot="start">
            <IonBackButton defaultHref={defaultHref} />
          </IonButtons>
        )}
        <IonTitle>{title}</IonTitle>
        {children}
      </IonToolbar>
    </IonHeader>
  );
}

export function PrimaryButton({ children, type, className, ...props }: ComponentProps<typeof IonButton>) {
  // use w-full instead expand="full" to preserve round corners
  return (
    <IonButton fill="solid" className={classNames("m-0 w-full", className)} type={type ?? "button"} {...props}>
      {children}
    </IonButton>
  );
}

export function TransparentButton({ children, type, className, ...props }: ComponentProps<typeof IonButton>) {
  // use w-full instead expand="full" to preserve round corners
  return (
    <IonButton fill="clear" className={classNames("m-0 w-full", className)} type={type ?? "button"} {...props}>
      {children}
    </IonButton>
  );
}

export function OutlinedButton({ children, type, className, ...props }: ComponentProps<typeof IonButton>) {
  // use w-full instead expand="full" to preserve round corners
  return (
    <IonButton fill="outline" className={classNames("m-0 w-full", className)} type={type ?? "button"} {...props}>
      {children}
    </IonButton>
  );
}

export function InputLabel({ children, className, required, ...props }: HTMLAttributes<HTMLDivElement> & { required?: boolean }) {
  return (
    <div className={classNames("text-on-primary-container font-medium tracking-wider uppercase", className)} {...props}>
      {children}
      {required && <span className="text-error ml-1">*</span>}
    </div>
  );
}

export function Input({ children, label, required, ...props }: ComponentProps<typeof IonInput>) {
  return (
    <IonInput labelPlacement="stacked" placeholder="..." required={required} {...props}>
      <InputLabel slot="label" required={required}>
        {label}
      </InputLabel>
      {children}
    </IonInput>
  );
}

export function Textarea({ children, label, required, ...props }: ComponentProps<typeof IonTextarea>) {
  return (
    <IonTextarea labelPlacement="stacked" placeholder="..." autoGrow={true} required={required} {...props}>
      <InputLabel slot="label" required={required}>
        {label}
      </InputLabel>
      {children}
    </IonTextarea>
  );
}

export function Select({ children, label, required, ...props }: ComponentProps<typeof IonSelect>) {
  return (
    <IonSelect labelPlacement="stacked" placeholder="..." required={required} {...props}>
      <InputLabel slot="label" required={required}>
        {label}
      </InputLabel>
      {children}
    </IonSelect>
  );
}

export function Toggle({ children, className, required, ...props }: ComponentProps<typeof IonToggle>) {
  return (
    <IonToggle justify="space-between" labelPlacement="start" className={classNames("w-full", className)} required={required} {...props}>
      <div className="whitespace-break-spaces">
        {children}
        {required && <span className="text-error ml-1">*</span>}
      </div>
    </IonToggle>
  );
}

export function Checkbox({ children, className, required, ...props }: ComponentProps<typeof IonCheckbox>) {
  /* TODO: add separate label as a workaround to https://github.com/ionic-team/ionic-docs/issues/3459 */
  return (
    <IonCheckbox justify="space-between" className={classNames("w-full", className)} required={required} {...props}>
      <div className="whitespace-break-spaces">
        {children}
        {required && <span className="text-error ml-1">*</span>}
      </div>
    </IonCheckbox>
  );
}

export const Drawer = ({ children, active, className }: { children: ReactNode; active: boolean; className?: string }) => {
  return (
    <div className="grid transition-[grid-template-rows]" style={{ gridTemplateRows: active ? "1fr" : "0fr" }}>
      <div className={classNames("overflow-hidden", className)}>{children}</div>
    </div>
  );
};

export function ItemLink({ children, style, ...props }: ComponentProps<typeof IonItem>) {
  return (
    // detail={false}: iOS mode adds its own chevron to clickable items, which doubled ours
    <IonItem lines="full" detail={false} style={Object.assign({ "--padding-start": "0" }, style)} {...props}>
      <div className="w-full p-4">{children}</div>
      <IonIcon slot="end" icon={chevronForward} />
    </IonItem>
  );
}

export const Anchor = forwardRef<HTMLAnchorElement, HTMLAttributes<HTMLAnchorElement> & { href?: string; textOnly?: boolean }>(function ({ children, className, href, textOnly, ...props }, ref) {
  return (
    (children || href) && (
      <a ref={ref} href={href} target="_blank" className={classNames("text-primary cursor-pointer", textOnly && "no-underline", className)} {...props}>
        {textOnly || <IonIcon icon={openOutline} className="mr-1 align-text-bottom" />}
        {children || href}
      </a>
    )
  );
});

export const Refresher = ({ onUpdate }: { onUpdate: () => Promise<void> }) => {
  return (
    <IonRefresher slot="fixed" onIonRefresh={(event) => onUpdate().finally(event.detail.complete)}>
      <IonRefresherContent />
    </IonRefresher>
  );
};

export const Copyable = ({ text }: { text: string }) => {
  const { t } = useTranslation();
  const { toastModal } = useModal();

  const handleClick = async () => {
    try {
      await window.navigator.clipboard.writeText(text);
      toastModal(t("basic.copyToClipboardSuccess"));
    } catch {
      toastModal(t("basic.copyToClipboardError"));
    }
  };

  return (
    <span className="inline-flex cursor-pointer" onClick={handleClick}>
      <IonIcon icon={clipboardOutline} className="text-primary mr-2 self-center" />
      {text}
    </span>
  );
};

export const BooleanIcon = ({ value, className, ...props }: ComponentProps<typeof IonIcon> & { value: boolean }) => {
  return <IonIcon className={classNames("align-middle text-2xl", value ? "text-success" : "text-error", className)} icon={value ? checkmarkCircleOutline : closeCircleOutline} {...props} />;
};

export const SmallWarning = ({ children, title }: { children?: ReactNode; title: string }) => {
  return (
    <div className="bg-primary-container rounded-lg p-4">
      <div className="grid grid-cols-[auto_1fr] gap-4">
        <IonIcon icon={alertCircleOutline} className="text-on-primary-container self-center text-2xl" />
        <p>{title}</p>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export const SmallSuccess = ({ children, title }: { children?: ReactNode; title: string }) => {
  return (
    <div className="bg-success-container rounded-lg p-4">
      <div className="grid grid-cols-[auto_1fr] gap-4">
        <IonIcon icon={checkmarkCircleOutline} className="text-on-success-container self-center text-2xl" />
        <p>{title}</p>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export const SmallError = ({ children, title }: { children?: ReactNode; title: string }) => {
  return (
    <div className="bg-error-container rounded-lg p-4">
      <div className="grid grid-cols-[auto_1fr] gap-4">
        <IonIcon icon={closeCircleOutline} className="text-on-error-container self-center text-2xl" />
        <p>{title}</p>
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
};

export const ColoredValue = ({ value, className, ...props }: HTMLAttributes<HTMLSpanElement> & { value: number }) => {
  return (
    <span className={classNames(value >= 0 ? "text-success" : "text-error", className)} {...props}>
      {value}
    </span>
  );
};

export const Fatal = ({ children, title = "", subtitle = "" }: { children?: ReactNode; title?: string; subtitle?: string }) => {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="text-center">
        <IonIcon className="text-error text-4xl" icon={alertCircleOutline} />
        <h4 className="text-error font-bold">{title}</h4>
        {subtitle && <p className="text-sm">{subtitle}</p>}
        {children && <div className="max-h-36 overflow-auto text-sm">{children}</div>}
      </div>
    </div>
  );
};

export const SpinnerPage = ({ name = "circular" }: { name?: ComponentProps<typeof IonSpinner>["name"] }) => {
  const { t } = useTranslation();
  const [state, setState] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => setState(true), 2000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <IonPage>
      <IonContent>
        <div className="flex h-full w-full items-center justify-center">
          <div className="text-center">
            <IonSpinner color="primary" name={name} />
            <Drawer active={state}>
              <p>{t("basic.loadingMoreThanExpected")}</p>
              <p>{t("basic.promiseContentLoad")}</p>
            </Drawer>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export const SkeletonPage = () => {
  return (
    <Page>
      <IonToolbar>
        <IonTitle>
          <IonSkeletonText animated style={{ width: "40%" }} />
        </IonTitle>
      </IonToolbar>
      <IonContent>
        <div className="flex flex-col gap-4 p-4">
          <IonSkeletonText animated />
          <IonSkeletonText animated style={{ width: "60%" }} />
          <br />
          <IonSkeletonText animated style={{ width: "80%" }} />
          <IonSkeletonText animated style={{ width: "70%" }} />
          <IonSkeletonText animated style={{ width: "40%" }} />
          <br />
          <IonSkeletonText animated style={{ width: "80%" }} />
          <IonSkeletonText animated style={{ width: "70%" }} />
          <IonSkeletonText animated style={{ width: "40%" }} />
          <br />
          <IonSkeletonText animated style={{ width: "80%" }} />
          <IonSkeletonText animated style={{ width: "70%" }} />
          <IonSkeletonText animated style={{ width: "40%" }} />
        </div>
      </IonContent>
    </Page>
  );
};
