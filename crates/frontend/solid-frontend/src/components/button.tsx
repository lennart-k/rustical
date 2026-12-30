import { ComponentProps } from "@solidjs/web"
import { omit } from "solid-js"
import styles from './button.module.css'

type ButtonProps = ComponentProps<"button"> & {}

export function Button(props: ButtonProps) {
  const rest = omit(props, "children", "class")
  return (
    <button {...rest} class={[props.class, styles.button]}>{props.children}</button>
  )
}
