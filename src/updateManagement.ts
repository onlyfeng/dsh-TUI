/** Update instructions supplied by the deployment that owns this installation. */
export function updateManagedBy(): string | undefined {
  return process.env.DSH_TUI_UPDATE_MANAGED_BY?.trim() || undefined
}
