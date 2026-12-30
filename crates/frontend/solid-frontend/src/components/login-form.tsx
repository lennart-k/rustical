import { createMemo, createSignal, Errored, Loading, Show } from 'solid-js'
import Card from './card'
import styles from './login-form.module.css'
import { getAuthOptions, postLogin } from '../api'
import { Button } from './button'

type LoginState = { status: 'idle' } | { status: 'submitting' } | { status: 'unauthorized' } | { status: 'error', message: string }

export default function LoginForm() {
  const authOptions = createMemo(
    async () => {
      const result = await getAuthOptions()
      return result.data
    }
  )

  const [login, setLogin] = createSignal<LoginState>({ status: 'idle' })
  const submitting = createMemo(() => login().status === 'submitting')


  async function submitLogin(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    if (login().status === 'submitting') return

    event.preventDefault()
    const formData = new FormData(event.currentTarget)

    setLogin(({ status: 'submitting' }))
    try {
      await postLogin({
        body: {
          username: formData.get('username')?.toString() ?? '',
          password: formData.get('password')?.toString() ?? '',
        }
      })
      window.location.replace('/frontend/user')
    } catch (e) {
      setLogin({
        status: "error",
        message: "Sign-in failed. Check your details and try again.",
      });
    }
  }

  function onInput() {
    setLogin(prev => (prev.status === 'error') ? { status: 'idle' } : prev)
  }

  return (
    <Card class={styles.login}>
      <h2>Login</h2>
      <form method="post" onSubmit={submitLogin} onInput={onInput}>
        <div class={styles.formField}>
          <label>
            Username
            <input type="text" name="username" placeholder="username" autocomplete="username" required disabled={submitting()} />
          </label>
        </div>
        <div class={styles.formField}>
          <label>
            Password
            <input type="password" name="password" placeholder="password" autocomplete="current-password" required disabled={submitting()} />
          </label>
        </div>
        <Button type="submit" disabled={submitting()}>{submitting() ? 'Logging in...' : 'Login'}</Button>

        {() => {
          const state = login()
          if (state.status !== 'error') return null
          return <p role="alert">{state.message}</p>
        }}
      </form>

      <Errored fallback={(error) => <p role="alert">{String(error())}</p>}>
        <Loading>
          <Show when={authOptions()?.oidc}>
            {(oidc) => (
              <form method="post" action={oidc().redirect_url}>
                <Button type="submit">{oidc().name}</Button>
              </form>
            )}
          </Show>
        </Loading>
      </Errored>
    </Card>
  )
}
