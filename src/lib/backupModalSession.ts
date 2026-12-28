export interface AsyncReadTicket {
  readonly sessionId: number;
  readonly authGeneration: number;
}

export interface BackupModalSessionController {
  openSession: () => number;
  closeOrUnmountSession: () => void;
  beginAsyncRead: () => AsyncReadTicket;
  isTicketCurrent: (ticket: AsyncReadTicket) => boolean;
  getPinnedAuthGeneration: () => number;
}

export function createBackupModalSessionController(
  getAuthGeneration: () => number,
): BackupModalSessionController {
  let sessionId = 0;
  let pinnedAuthGeneration = getAuthGeneration();
  let isOpen = false;

  return {
    openSession() {
      sessionId += 1;
      isOpen = true;
      pinnedAuthGeneration = getAuthGeneration();
      return pinnedAuthGeneration;
    },
    closeOrUnmountSession() {
      sessionId += 1;
      isOpen = false;
    },
    beginAsyncRead() {
      sessionId += 1;
      return {
        sessionId,
        authGeneration: pinnedAuthGeneration,
      };
    },
    isTicketCurrent(ticket: AsyncReadTicket) {
      return isOpen && ticket.sessionId === sessionId;
    },
    getPinnedAuthGeneration() {
      return pinnedAuthGeneration;
    },
  };
}
