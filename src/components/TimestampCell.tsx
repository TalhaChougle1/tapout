/**
 * TimestampCell — shows "Recorded at" with seconds in IST.
 * Hover shows full "Created by X at ... / Last edited by Y at ..." tooltip.
 */
import { fmtTimestamp, fmtTimestampShort } from '@/utils/format'
import type { AuditStamp } from '@/types'

interface Props extends AuditStamp {
  short?: boolean
}

export default function TimestampCell({ createdAt, createdBy, updatedAt, updatedBy, short }: Props) {
  const display = short ? fmtTimestampShort(updatedAt) : fmtTimestamp(updatedAt)
  const wasEdited = updatedAt !== createdAt

  return (
    <div className="group relative inline-block">
      <span className="text-xs tabnum text-[var(--color-muted)] whitespace-nowrap cursor-default">
        {display}
      </span>

      {/* Tooltip */}
      <div className="absolute bottom-full left-0 mb-1.5 z-50 hidden group-hover:block pointer-events-none">
        <div className="bg-[#0F172A] text-white text-xs rounded-xl px-3 py-2 shadow-xl whitespace-nowrap space-y-1 min-w-max">
          <div className="text-gray-400">Created by <span className="text-white font-medium">{createdBy}</span></div>
          <div className="tabnum text-[11px] text-gray-300">{fmtTimestamp(createdAt)}</div>
          {wasEdited && <>
            <div className="text-gray-400 mt-1">Last edited by <span className="text-white font-medium">{updatedBy}</span></div>
            <div className="tabnum text-[11px] text-gray-300">{fmtTimestamp(updatedAt)}</div>
          </>}
        </div>
      </div>
    </div>
  )
}
