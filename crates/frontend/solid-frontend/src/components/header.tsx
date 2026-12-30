import { Element } from "solid-js";

export default function Header(props: { home: string, children: Element }) {
  return (
    <header>
      <a class="logo" href={props.home}>RustiCal</a>
      {props.children}
    </header>
  )
}

