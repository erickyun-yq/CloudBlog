export type PasskeyRequestOptionsResult
  = | { success: true, options: PublicKeyCredentialRequestOptions }
    | { success: false, message: string }

export type PasskeyAssertionPayload = {
  id: string
  rawId: string
  type: PublicKeyCredentialType
  response: {
    authenticatorData: string
    clientDataJSON: string
    signature: string
    userHandle: string | null
  }
}
