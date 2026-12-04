export type RequestCodeResult
  = | { success: true }
    | { success: false, message: string }
