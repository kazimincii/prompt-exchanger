"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";

interface UseVirtualListOptions {
  itemCount: number;
  itemHeight: number;
  overscan?: number;
  containerHeight?: number;
}

interface VirtualItem {
  index: number;
  start: number;
  size: number;
}

export function useVirtualList({
  itemCount,
  itemHeight,
  overscan = 3,
  containerHeight = 400,
}: UseVirtualListOptions) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalHeight = itemCount * itemHeight;

  const { startIndex, endIndex, virtualItems } = useMemo(() => {
    const start = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const visibleCount = Math.ceil(containerHeight / itemHeight);
    const end = Math.min(itemCount - 1, start + visibleCount + overscan * 2);

    const items: VirtualItem[] = [];
    for (let i = start; i <= end; i++) {
      items.push({
        index: i,
        start: i * itemHeight,
        size: itemHeight,
      });
    }

    return {
      startIndex: start,
      endIndex: end,
      virtualItems: items,
    };
  }, [scrollTop, itemHeight, itemCount, containerHeight, overscan]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const scrollToIndex = useCallback(
    (index: number, align: "start" | "center" | "end" = "start") => {
      if (!containerRef.current) return;

      let offset = index * itemHeight;
      if (align === "center") {
        offset -= containerHeight / 2 - itemHeight / 2;
      } else if (align === "end") {
        offset -= containerHeight - itemHeight;
      }

      containerRef.current.scrollTop = Math.max(0, offset);
    },
    [itemHeight, containerHeight]
  );

  const getContainerProps = useCallback(
    () => ({
      ref: containerRef,
      onScroll: handleScroll,
      style: {
        height: containerHeight,
        overflow: "auto" as const,
        position: "relative" as const,
      },
    }),
    [handleScroll, containerHeight]
  );

  const getListProps = useCallback(
    () => ({
      style: {
        height: totalHeight,
        position: "relative" as const,
      },
    }),
    [totalHeight]
  );

  const getItemProps = useCallback(
    (item: VirtualItem) => ({
      style: {
        position: "absolute" as const,
        top: 0,
        left: 0,
        width: "100%",
        height: item.size,
        transform: `translateY(${item.start}px)`,
      },
    }),
    []
  );

  return {
    virtualItems,
    totalHeight,
    startIndex,
    endIndex,
    scrollToIndex,
    getContainerProps,
    getListProps,
    getItemProps,
    containerRef,
  };
}

// Grid virtualization
interface UseVirtualGridOptions {
  itemCount: number;
  itemWidth: number;
  itemHeight: number;
  containerWidth?: number;
  containerHeight?: number;
  overscan?: number;
  gap?: number;
}

export function useVirtualGrid({
  itemCount,
  itemWidth,
  itemHeight,
  containerWidth = 800,
  containerHeight = 600,
  overscan = 2,
  gap = 16,
}: UseVirtualGridOptions) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const columnsCount = Math.max(1, Math.floor((containerWidth + gap) / (itemWidth + gap)));
  const rowsCount = Math.ceil(itemCount / columnsCount);
  const totalHeight = rowsCount * (itemHeight + gap) - gap;

  const { virtualItems } = useMemo(() => {
    const startRow = Math.max(0, Math.floor(scrollTop / (itemHeight + gap)) - overscan);
    const visibleRows = Math.ceil(containerHeight / (itemHeight + gap));
    const endRow = Math.min(rowsCount - 1, startRow + visibleRows + overscan * 2);

    const items: Array<{
      index: number;
      row: number;
      column: number;
      x: number;
      y: number;
    }> = [];

    for (let row = startRow; row <= endRow; row++) {
      for (let col = 0; col < columnsCount; col++) {
        const index = row * columnsCount + col;
        if (index >= itemCount) break;
        
        items.push({
          index,
          row,
          column: col,
          x: col * (itemWidth + gap),
          y: row * (itemHeight + gap),
        });
      }
    }

    return { virtualItems: items };
  }, [scrollTop, itemHeight, itemCount, containerHeight, overscan, columnsCount, rowsCount, itemWidth, gap]);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  return {
    virtualItems,
    totalHeight,
    columnsCount,
    rowsCount,
    containerRef,
    handleScroll,
  };
}
