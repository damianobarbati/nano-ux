"use client";

import cx from "clsx-tw";
import React from "react";
import type { IconType } from "react-icons";
import * as z from "zod/mini";
import { productColors } from "../productColors.ts";
import { Spinner } from "./Spinner.tsx";

export { cx };

type ButtonIcon = IconType | { icon: IconType; visible: boolean; hideAfterMs?: number };

export const buttonColors = ["primary", "secondary", "success", "warning", "danger", ...productColors] as const;

const buttonBasePropsSchema = z.object({
  mobileSize: z.optional(z.enum(["sm", "md", "lg"])),
  size: z.optional(z.enum(["sm", "md", "lg"])),
  color: z.optional(z.enum(buttonColors)),
  variant: z.optional(z.enum(["solid", "outline", "ghost"])),
  pulse: z.optional(z.boolean()),
  className: z.optional(z.string()),
  children: z.optional(z.custom<React.ReactNode>()),
  leftIcon: z.optional(z.custom<ButtonIcon>()),
  rightIcon: z.optional(z.custom<ButtonIcon>()),
});

export const ButtonPropsSchema = z.extend(buttonBasePropsSchema, {
  disabled: z.optional(z.boolean()),
  loading: z.optional(z.boolean()),
  loadingPosition: z.optional(z.enum(["left", "right"])),
  strings: z.optional(z.object({ loading: z.optional(z.string()) })),
});

type ButtonBaseProps = z.infer<typeof buttonBasePropsSchema>;

type ActionButtonProps = z.infer<typeof ButtonPropsSchema> &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, keyof ButtonBaseProps> & {
    as?: "button";
  };

type NavigationButtonProps = ButtonBaseProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof ButtonBaseProps | "href"> & {
    as: "a";
    href: string;
    loading?: never;
  };

export type ButtonProps = ActionButtonProps | NavigationButtonProps;

const variantClasses = {
  solid: "button-solid",
  outline: "button-outline",
  ghost: "button-ghost",
};

const sizeClasses = {
  sm: "button-sm",
  md: "button-md",
  lg: "button-lg",
};

const desktopSizeClasses = {
  sm: "button-desktop-sm",
  md: "button-desktop-md",
  lg: "button-desktop-lg",
};

const getButtonClassName = ({
  className,
  variant = "solid",
  size = "md",
  mobileSize,
  color = "primary",
  pulse,
}: ButtonBaseProps) => {
  const colorClass = productColors.some((name) => name === color) ? `button-tone-${color}` : `button-${color}`;

  const result = cx(
    "button rounded-control",
    colorClass,
    variantClasses[variant],
    sizeClasses[mobileSize ?? size],
    mobileSize && desktopSizeClasses[size],
    pulse && "button-pulse",
    className,
  );

  return result;
};

type IconSlotProps = {
  loadingLabel?: string;
  icon?: ButtonIcon;
  side: "left" | "right";
  loading?: boolean;
};

const IconSlot = ({ icon, side, loading, loadingLabel }: IconSlotProps) => {
  const config = typeof icon === "object" ? icon : undefined;
  const Icon = typeof icon === "function" ? icon : config?.icon;
  const showIcon = !!Icon && !loading && (config?.visible ?? true);
  const duration = config?.hideAfterMs;
  const [expired, setExpired] = React.useState(false);

  React.useEffect(() => {
    setExpired(false);

    if (showIcon && duration !== undefined) {
      const timer = window.setTimeout(() => setExpired(true), duration);
      return () => window.clearTimeout(timer);
    }
  }, [showIcon, duration, Icon]);

  return (
    <span className="button-icon" data-side={side} data-visible={!!loading || (showIcon && !expired)}>
      {loading && <Spinner centered={false} label={loadingLabel} size="sm" />}
      {!loading && Icon && <Icon size="1rem" />}
    </span>
  );
};

type ButtonContentProps = Pick<ButtonBaseProps, "children" | "leftIcon" | "rightIcon"> & {
  loading?: boolean;
  loadingPosition?: "left" | "right";
  strings?: { loading?: string };
};

const ButtonContent = ({ children, leftIcon, rightIcon, loading, strings, loadingPosition }: ButtonContentProps) => {
  const spinnerSide = loadingPosition ?? (loading !== undefined ? "right" : undefined);
  if (!leftIcon && !rightIcon && !spinnerSide) return <>{children}</>;

  return (
    <span className="button-content">
      {(leftIcon || spinnerSide === "left") && (
        <IconSlot
          loadingLabel={strings?.loading}
          side="left"
          icon={leftIcon}
          loading={spinnerSide === "left" && loading}
        />
      )}
      {children}
      {(rightIcon || spinnerSide === "right") && (
        <IconSlot
          loadingLabel={strings?.loading}
          side="right"
          icon={rightIcon}
          loading={spinnerSide === "right" && loading}
        />
      )}
    </span>
  );
};

export const Button = (props: ButtonProps) => {
  if (props.as === "a") {
    const {
      as: _as,
      children,
      leftIcon,
      rightIcon,
      className,
      variant,
      href,
      size,
      mobileSize,
      color,
      pulse,
      ...anchorProps
    } = props;

    const buttonClassName = getButtonClassName({
      className,
      variant,
      size,
      mobileSize,
      color,
      pulse,
    });

    return (
      <a className={buttonClassName} href={href} {...anchorProps}>
        <ButtonContent leftIcon={leftIcon} rightIcon={rightIcon}>
          {children}
        </ButtonContent>
      </a>
    );
  }

  const {
    as: _as,
    children,
    className,
    disabled,
    variant,
    loading,
    strings,
    loadingPosition,
    leftIcon,
    rightIcon,
    pulse,
    size,
    mobileSize,
    type = "button",
    color,
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      className={getButtonClassName({
        className,
        variant,
        size,
        mobileSize,
        color,
        pulse,
      })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      type={type}
    >
      <ButtonContent
        loading={loading}
        strings={strings}
        loadingPosition={loadingPosition}
        leftIcon={leftIcon}
        rightIcon={rightIcon}
      >
        {children}
      </ButtonContent>
    </button>
  );
};
