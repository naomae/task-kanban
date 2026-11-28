"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";

export type TaskCardProps = {
  title: string;
  description?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

export function TaskCard({ title, description, onEdit, onDelete }: TaskCardProps) {
  return (
    <Card
      size="sm"
      className="group/task transition-shadow hover:shadow-md hover:ring-foreground/20"
    >
      <CardHeader>
        <h3
          data-slot="card-title"
          className="font-heading text-sm leading-snug font-medium break-words"
        >
          {title}
        </h3>
        {description && (
          <CardDescription className="line-clamp-4 whitespace-pre-wrap break-words">
            {description}
          </CardDescription>
        )}
        {(onEdit || onDelete) && (
          <CardAction className="flex gap-0.5 opacity-70 transition-opacity group-hover/task:opacity-100 group-focus-within/task:opacity-100">
            {onEdit && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="編集"
                title="編集"
                onClick={onEdit}
              >
                <Pencil />
              </Button>
            )}
            {onDelete && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="削除"
                title="削除"
                onClick={onDelete}
                className="hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 />
              </Button>
            )}
          </CardAction>
        )}
      </CardHeader>
    </Card>
  );
}
