import { createMemo, Errored, Loading } from "solid-js"
import { getUser } from "../../api"
import { HeaderPortal } from "../../App"

export default function UserPage() {
  const user = createMemo(
    async () => {
      const result = await getUser()
      return result.data
    }
  )

  return (
    <>
      <HeaderPortal>
        <a>Hello</a>
      </HeaderPortal>
      <h1>User</h1>

      <Errored fallback={(error) => <p role="alert">{String(error())}</p>}>
        <Loading>
          <p>Welcome {user().displayname || user().id}</p>
        </Loading>
      </Errored>
    </>
  )
}
