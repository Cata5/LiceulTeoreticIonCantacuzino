"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { AdminEntityTabProps } from "@/components/admin/editor-types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { isJsonObject, type JsonValue } from "@/lib/admin-editor";

type MessageDraft = {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  sentAt: string;
  isRead: boolean;
};

type StatusFilter = "all" | "unread" | "read";
type SortOrder = "newest" | "oldest";

function getCookieValue(name: string) {
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escapedName}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : "";
}

function getSentAtTimestamp(value: string) {
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function formatSentAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function parseMessageDraft(value: JsonValue): MessageDraft | null {
  if (!isJsonObject(value)) {
    return null;
  }

  const id = typeof value.id === "string" ? value.id : "";
  const senderName = typeof value.senderName === "string" ? value.senderName : "";
  const senderEmail = typeof value.senderEmail === "string" ? value.senderEmail : "";
  const subject = typeof value.subject === "string" ? value.subject : "";
  const body = typeof value.body === "string" ? value.body : "";
  const sentAt = typeof value.sentAt === "string" ? value.sentAt : "";
  const isRead = typeof value.isRead === "boolean" ? value.isRead : false;

  if (
    id.length === 0 ||
    senderName.length === 0 ||
    senderEmail.length === 0 ||
    subject.length === 0 ||
    body.length === 0 ||
    sentAt.length === 0
  ) {
    return null;
  }

  return {
    id,
    senderName,
    senderEmail,
    subject,
    body,
    sentAt,
    isRead,
  };
}

export function MessagesTabEditor({
  draftData,
  isLoading,
  onReload,
}: AdminEntityTabProps) {
  const router = useRouter();
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const [isMutating, setIsMutating] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  const messages = useMemo(() => {
    if (!Array.isArray(draftData)) {
      return [] as MessageDraft[];
    }

    return draftData
      .map((item) => parseMessageDraft(item))
      .filter((item): item is MessageDraft => item !== null);
  }, [draftData]);

  const unreadCount = useMemo(
    () => messages.filter((message) => !message.isRead).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = messages.filter((message) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "read" ? message.isRead : !message.isRead);

      if (!matchesStatus) {
        return false;
      }

      if (normalizedQuery.length === 0) {
        return true;
      }

      return [
        message.senderName,
        message.senderEmail,
        message.subject,
        message.body,
      ].some((field) => field.toLowerCase().includes(normalizedQuery));
    });

    return filtered.sort((a, b) => {
      const delta = getSentAtTimestamp(a.sentAt) - getSentAtTimestamp(b.sentAt);
      return sortOrder === "newest" ? -delta : delta;
    });
  }, [messages, searchQuery, sortOrder, statusFilter]);

  const selectedMessage = useMemo(() => {
    if (filteredMessages.length === 0) {
      return null;
    }

    if (selectedMessageId !== null) {
      const match = filteredMessages.find((message) => message.id === selectedMessageId);
      if (match) {
        return match;
      }
    }

    return filteredMessages[0];
  }, [filteredMessages, selectedMessageId]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== "all" || sortOrder !== "newest";

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setSortOrder("newest");
  };

  const handleToggleRead = async () => {
    if (!selectedMessage || isMutating) {
      return;
    }

    const csrfToken = getCookieValue("admin_csrf");

    setIsMutating(true);
    setActionError(null);

    try {
      const response = await fetch("/api/admin/messages", {
        method: "PATCH",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: JSON.stringify({
          id: selectedMessage.id,
          isRead: !selectedMessage.isRead,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
      };

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Nu am putut actualiza starea mesajului.");
      }

      onReload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Eroare neașteptată la actualizare.";
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedMessage || isMutating) {
      return;
    }

    const confirmed = window.confirm(
      "Sigur doriți să ștergeți acest mesaj? Această acțiune este ireversibilă."
    );

    if (!confirmed) {
      return;
    }

    const csrfToken = getCookieValue("admin_csrf");

    setIsMutating(true);
    setActionError(null);

    try {
      const response = await fetch("/api/admin/messages", {
        method: "DELETE",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "x-csrf-token": csrfToken } : {}),
        },
        body: JSON.stringify({
          id: selectedMessage.id,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
      };

      if (response.status === 401 || response.status === 403) {
        router.replace("/admin/login");
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Nu am putut șterge mesajul.");
      }

      onReload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Eroare neașteptată la ștergere.";
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
        Se încarcă mesajele...
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <div className="flex h-[720px] flex-col rounded-xl border border-border/40 bg-card p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-border/40 pb-4">
          <h2 className="text-xl font-bold tracking-tight">Mesaje primite</h2>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {filteredMessages.length}
            </Badge>
            <Badge variant="outline" className="rounded-full text-xs">
              {unreadCount} necitite
            </Badge>
          </div>
        </div>

        {messages.length > 0 && (
          <div className="mb-4 space-y-3 border-b border-border/40 pb-4">
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Căutare după expeditor, email, subiect sau mesaj..."
              aria-label="Căutare mesaje"
              className="h-10"
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "all" ? "default" : "outline"}
                onClick={() => setStatusFilter("all")}
              >
                Toate
              </Button>
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "unread" ? "default" : "outline"}
                onClick={() => setStatusFilter("unread")}
              >
                Necitite
              </Button>
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "read" ? "default" : "outline"}
                onClick={() => setStatusFilter("read")}
              >
                Citite
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setSortOrder((current) => (current === "newest" ? "oldest" : "newest"))}
              >
                {sortOrder === "newest" ? "Cele mai noi" : "Cele mai vechi"}
              </Button>
              {hasActiveFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={resetFilters}
                >
                  Resetează filtrele
                </Button>
              )}
            </div>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            Nu a fost primit niciun mesaj de contact până acum.
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            Niciun mesaj nu corespunde filtrelor aplicate.
          </div>
        ) : (
          <div className="flex-1 space-y-2 overflow-y-auto pr-2">
            {filteredMessages.map((message) => {
              const active = message.id === selectedMessage?.id;

              return (
                <button
                  key={message.id}
                  type="button"
                  onClick={() => setSelectedMessageId(message.id)}
                  className={`group relative flex w-full flex-col gap-1.5 rounded-2xl p-4 text-left transition-all ${
                    active ? "bg-green-800/10" : "hover:bg-muted/60"
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span
                      className={`line-clamp-1 font-semibold ${
                        active
                          ? "text-green-900 dark:text-green-600"
                          : message.isRead
                            ? "text-muted-foreground"
                            : "text-foreground"
                      }`}
                    >
                      {message.senderName}
                    </span>
                    {!message.isRead && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-green-700 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                    )}
                  </div>
                  <span
                    className={`line-clamp-1 text-sm ${
                      active ? "text-green-900/80 dark:text-green-600/80" : "text-muted-foreground"
                    }`}
                  >
                    {message.subject}
                  </span>
                  <span
                    className={`text-xs ${
                      active ? "text-green-900/60 dark:text-green-600/60" : "text-muted-foreground/60"
                    }`}
                  >
                    {formatSentAt(message.sentAt)}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="flex h-[720px] flex-col overflow-y-auto rounded-xl border border-border/40 bg-card p-6 shadow-sm lg:p-10">
        {!selectedMessage ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-8 text-center text-base text-muted-foreground">
            Selectați un mesaj din lista din stânga pentru a citi detaliile.
          </div>
        ) : (
          <>
            <div className="mb-8 border-b border-border/40 pb-8">
              <h3 className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl lg:leading-tight">
                {selectedMessage.subject}
              </h3>

              <div className="flex flex-wrap items-center justify-between gap-6">
                <div className="flex flex-col gap-1.5">
                  <span className="text-base font-semibold text-foreground">
                    {selectedMessage.senderName}
                  </span>
                  <a
                    href={`mailto:${selectedMessage.senderEmail}`}
                    className="inline-flex w-fit text-sm font-medium text-green-800 transition-colors hover:text-green-900 hover:underline dark:text-green-600 dark:hover:text-green-500"
                  >
                    {selectedMessage.senderEmail}
                  </a>
                </div>

                <div className="flex flex-col items-end gap-2 text-right">
                  <span className="text-sm text-muted-foreground">
                    {formatSentAt(selectedMessage.sentAt)}
                  </span>
                  <Badge variant={selectedMessage.isRead ? "secondary" : "default"} className="font-medium">
                    {selectedMessage.isRead ? "Citit" : "Mesaj nou"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="prose prose-sm max-w-none text-foreground/90 dark:prose-invert sm:prose-base">
              <p className="whitespace-pre-wrap leading-relaxed">{selectedMessage.body}</p>
            </div>

            <div className="mt-auto pt-10">
              <div className="flex flex-wrap items-center gap-3 border-t border-border/40 pt-6">
                <Button
                  type="button"
                  variant={selectedMessage.isRead ? "outline" : "default"}
                  onClick={handleToggleRead}
                  disabled={isMutating}
                  className={selectedMessage.isRead ? "" : "bg-green-800 text-white hover:bg-green-900"}
                >
                  {isMutating
                    ? "Se procesează..."
                    : selectedMessage.isRead
                      ? "Marchează ca necitit"
                      : "Marchează ca citit"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isMutating}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  {isMutating ? "Se procesează..." : "Șterge mesajul"}
                </Button>
              </div>
              {actionError && <p className="mt-3 text-sm text-red-600 dark:text-red-400">{actionError}</p>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
