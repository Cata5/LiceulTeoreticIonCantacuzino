"use client";

import { useEffect, useMemo, useState } from "react";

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

  useEffect(() => {
    if (filteredMessages.length === 0) {
      if (selectedMessageId !== null) {
        setSelectedMessageId(null);
      }
      return;
    }

    const messageStillExists =
      selectedMessageId !== null && filteredMessages.some((message) => message.id === selectedMessageId);

    if (!messageStillExists) {
      setSelectedMessageId(filteredMessages[0].id);
    }
  }, [filteredMessages, selectedMessageId]);

  const selectedMessage =
    filteredMessages.find((message) => message.id === selectedMessageId) ?? null;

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
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Could not update the message.");
      }

      onReload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected update error.";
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
      "Are you sure you want to delete this message? This action cannot be undone."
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
        window.location.href = "/admin/login";
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error ?? "Could not delete the message.");
      }

      onReload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unexpected delete error.";
      setActionError(message);
    } finally {
      setIsMutating(false);
    }
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
        Loading messages...
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <div className="flex h-[720px] flex-col rounded-3xl border border-border/40 bg-card p-4 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-border/40 pb-4">
          <h2 className="text-xl font-bold tracking-tight">Inbox messages</h2>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              {filteredMessages.length}
            </Badge>
            <Badge variant="outline" className="rounded-full text-xs">
              {unreadCount} unread
            </Badge>
          </div>
        </div>

        {messages.length > 0 && (
          <div className="mb-4 space-y-3 border-b border-border/40 pb-4">
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search sender, email, subject or message"
              aria-label="Search messages"
              className="h-10"
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "all" ? "default" : "outline"}
                onClick={() => setStatusFilter("all")}
              >
                All
              </Button>
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "unread" ? "default" : "outline"}
                onClick={() => setStatusFilter("unread")}
              >
                Unread
              </Button>
              <Button
                type="button"
                size="sm"
                variant={statusFilter === "read" ? "default" : "outline"}
                onClick={() => setStatusFilter("read")}
              >
                Read
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setSortOrder((current) => (current === "newest" ? "oldest" : "newest"))}
              >
                {sortOrder === "newest" ? "Newest first" : "Oldest first"}
              </Button>
              {hasActiveFilters && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={resetFilters}
                >
                  Clear filters
                </Button>
              )}
            </div>
          </div>
        )}

        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            No messages received yet.
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-6 text-center text-sm text-muted-foreground">
            No messages match your filters.
          </div>
        ) : (
          <div className="flex-1 space-y-2 overflow-y-auto pr-2">
            {filteredMessages.map((message) => {
              const active = message.id === selectedMessageId;

              return (
                <button
                  key={message.id}
                  type="button"
                  onClick={() => setSelectedMessageId(message.id)}
                  className={`group relative flex w-full flex-col gap-1.5 rounded-2xl p-4 text-left transition-all ${
                    active ? "bg-emerald-600/10" : "hover:bg-muted/60"
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span
                      className={`line-clamp-1 font-semibold ${
                        active
                          ? "text-emerald-700 dark:text-emerald-400"
                          : message.isRead
                            ? "text-muted-foreground"
                            : "text-foreground"
                      }`}
                    >
                      {message.senderName}
                    </span>
                    {!message.isRead && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                    )}
                  </div>
                  <span
                    className={`line-clamp-1 text-sm ${
                      active ? "text-emerald-700/80 dark:text-emerald-400/80" : "text-muted-foreground"
                    }`}
                  >
                    {message.subject}
                  </span>
                  <span
                    className={`text-xs ${
                      active ? "text-emerald-700/60 dark:text-emerald-400/60" : "text-muted-foreground/60"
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

      <div className="flex h-[720px] flex-col overflow-y-auto rounded-3xl border border-border/40 bg-card p-6 shadow-sm lg:p-10">
        {!selectedMessage ? (
          <div className="flex h-full items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 p-8 text-center text-base text-muted-foreground">
            Select a message from the list on the left to read the details.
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
                    className="inline-flex w-fit text-sm font-medium text-emerald-600 transition-colors hover:text-emerald-700 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300"
                  >
                    {selectedMessage.senderEmail}
                  </a>
                </div>

                <div className="flex flex-col items-end gap-2 text-right">
                  <span className="text-sm text-muted-foreground">
                    {formatSentAt(selectedMessage.sentAt)}
                  </span>
                  <Badge variant={selectedMessage.isRead ? "secondary" : "default"} className="font-medium">
                    {selectedMessage.isRead ? "Read" : "New message"}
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
                  className={selectedMessage.isRead ? "" : "bg-emerald-600 text-white hover:bg-emerald-700"}
                >
                  {isMutating
                    ? "Processing..."
                    : selectedMessage.isRead
                      ? "Mark as unread"
                      : "Mark as read"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDelete}
                  disabled={isMutating}
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/30 dark:text-red-400 dark:hover:bg-red-950/30"
                >
                  {isMutating ? "Processing..." : "Delete message"}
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
