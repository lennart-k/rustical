import LoginForm from "../../components/login-form";
import styles from "./index.module.css"

export default function Login() {
  return (
    <div class={styles.login}>
      <LoginForm />
    </div>
  )
}
