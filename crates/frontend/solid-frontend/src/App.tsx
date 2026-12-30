import { Title } from '@solidjs/meta'; import { createContext, createSignal, Element, Loading, Show, useContext } from 'solid-js';
import { paths, Router } from './router';
import './App.css';
import Header from './components/header';
import { Portal } from '@solidjs/web';

export const HeaderTarget = createContext<() => HTMLElement | undefined>()

export function HeaderPortal(props: { children: Element }) {
  const getHeader = useContext(HeaderTarget)

  return (
    <Show when={getHeader()}>{(target) => (
      <Portal mount={target()}>
        {props.children}
      </Portal>
    )}</Show>
  )
}

export default function App() {
  const [header, setHeader] = createSignal<HTMLElement>()

  return (
    <Router>
      {(props) => (
        <>
          <Title>Solid App</Title>
          <HeaderTarget value={header}>
            <Header home={paths()}>
              <div ref={setHeader}></div>
            </Header>
            <main>
              <Loading fallback={<span>Loading…</span>}>{props.children}</Loading>
            </main>
          </HeaderTarget>
        </>
      )}
    </Router>
  );
}
