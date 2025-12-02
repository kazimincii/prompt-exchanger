"use client";

import { useState, useCallback, useRef, DragEvent } from "react";

interface UseDragDropOptions<T> {
  onDrop?: (item: T, targetIndex: number) => void;
  onReorder?: (items: T[], fromIndex: number, toIndex: number) => void;
}

interface DragState {
  isDragging: boolean;
  dragIndex: number | null;
  dropIndex: number | null;
}

export function useDragDrop<T>({ onDrop, onReorder }: UseDragDropOptions<T> = {}) {
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    dragIndex: null,
    dropIndex: null,
  });
  const draggedItemRef = useRef<T | null>(null);

  const handleDragStart = useCallback(
    (index: number, item: T) => (e: DragEvent) => {
      draggedItemRef.current = item;
      setDragState({ isDragging: true, dragIndex: index, dropIndex: null });
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(index));
      // Add drag image
      if (e.currentTarget instanceof HTMLElement) {
        e.dataTransfer.setDragImage(e.currentTarget, 20, 20);
      }
    },
    []
  );

  const handleDragOver = useCallback(
    (index: number) => (e: DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDragState((prev) => ({ ...prev, dropIndex: index }));
    },
    []
  );

  const handleDragLeave = useCallback(() => {
    setDragState((prev) => ({ ...prev, dropIndex: null }));
  }, []);

  const handleDrop = useCallback(
    (targetIndex: number, items?: T[]) => (e: DragEvent) => {
      e.preventDefault();
      const fromIndex = parseInt(e.dataTransfer.getData("text/plain"), 10);
      
      if (draggedItemRef.current && onDrop) {
        onDrop(draggedItemRef.current, targetIndex);
      }
      
      if (items && onReorder && fromIndex !== targetIndex) {
        const newItems = [...items];
        const [removed] = newItems.splice(fromIndex, 1);
        newItems.splice(targetIndex, 0, removed);
        onReorder(newItems, fromIndex, targetIndex);
      }
      
      setDragState({ isDragging: false, dragIndex: null, dropIndex: null });
      draggedItemRef.current = null;
    },
    [onDrop, onReorder]
  );

  const handleDragEnd = useCallback(() => {
    setDragState({ isDragging: false, dragIndex: null, dropIndex: null });
    draggedItemRef.current = null;
  }, []);

  const getDragProps = useCallback(
    (index: number, item: T) => ({
      draggable: true,
      onDragStart: handleDragStart(index, item),
      onDragEnd: handleDragEnd,
      "data-dragging": dragState.dragIndex === index,
    }),
    [handleDragStart, handleDragEnd, dragState.dragIndex]
  );

  const getDropProps = useCallback(
    (index: number, items?: T[]) => ({
      onDragOver: handleDragOver(index),
      onDragLeave: handleDragLeave,
      onDrop: handleDrop(index, items),
      "data-drop-target": dragState.dropIndex === index,
    }),
    [handleDragOver, handleDragLeave, handleDrop, dragState.dropIndex]
  );

  return {
    dragState,
    getDragProps,
    getDropProps,
    isDragging: dragState.isDragging,
    dragIndex: dragState.dragIndex,
    dropIndex: dragState.dropIndex,
  };
}

// File drop hook
interface UseFileDropOptions {
  accept?: string[];
  maxSize?: number; // bytes
  maxFiles?: number;
  onDrop?: (files: File[]) => void;
  onError?: (error: string) => void;
}

export function useFileDrop({
  accept = [],
  maxSize = 10 * 1024 * 1024, // 10MB default
  maxFiles = 10,
  onDrop,
  onError,
}: UseFileDropOptions = {}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [files, setFiles] = useState<File[]>([]);

  const validateFile = useCallback(
    (file: File): string | null => {
      if (accept.length > 0) {
        const fileType = file.type || "";
        const fileExt = `.${file.name.split(".").pop()?.toLowerCase()}`;
        const isAccepted = accept.some(
          (type) => type === fileType || type === fileExt || type === "*/*"
        );
        if (!isAccepted) {
          return `Dosya türü desteklenmiyor: ${file.name}`;
        }
      }
      if (file.size > maxSize) {
        return `Dosya çok büyük: ${file.name} (max ${Math.round(maxSize / 1024 / 1024)}MB)`;
      }
      return null;
    },
    [accept, maxSize]
  );

  const handleDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const droppedFiles = Array.from(e.dataTransfer.files);
      
      if (droppedFiles.length > maxFiles) {
        onError?.(`Maksimum ${maxFiles} dosya yüklenebilir`);
        return;
      }

      const validFiles: File[] = [];
      for (const file of droppedFiles) {
        const error = validateFile(file);
        if (error) {
          onError?.(error);
        } else {
          validFiles.push(file);
        }
      }

      if (validFiles.length > 0) {
        setFiles(validFiles);
        onDrop?.(validFiles);
      }
    },
    [maxFiles, validateFile, onDrop, onError]
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const getDropZoneProps = useCallback(
    () => ({
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
      "data-drag-over": isDragOver,
    }),
    [handleDragOver, handleDragLeave, handleDrop, isDragOver]
  );

  return {
    isDragOver,
    files,
    clearFiles,
    getDropZoneProps,
  };
}
