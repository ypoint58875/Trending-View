import { type DragEvent as ReactDragEvent } from "react";
import { zhCN as copy } from "../i18n/zh-CN";
import { areStrategiesEquivalent } from "@/lib/analysis/strategies";
import { resolveTacticalAllocationMode } from "@/lib/analysis/strategy-combinations";
import {
  canReuseSavedBacktestMarketSeries, reorderSavedBacktestFolders, reorderSavedBacktestGroups,
  reorderSavedBacktestsWithinGroup, savedBacktestInstrumentKey, type SavedBacktestRecord,
  type SavedBacktestFolder,
} from "@/lib/analysis/saved-backtests";
import {
  DAILY_INTERVAL, createMovingAverageSlopeFilterDraft, strategyPlanEntryFilter,
  cloneStrategyPlan, type SavedBacktestDragState,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useResearchEffects } from "./useResearchEffects";
import type { useStrategyActions } from "./useStrategyActions";

export function useShortcutActions(
  researchState: ReturnType<typeof useResearchState>,
  researchEffects: ReturnType<typeof useResearchEffects>,
  strategyActions: ReturnType<typeof useStrategyActions>,
) {
  const {
    setActiveValidatedKey, setSavedChartOpenRevision, series, instrument, researchInterval,
    visibleInstrumentKeyRef, setInstrument, setRefreshVersion, setStrategyAId,
    setStrategyAParameters, setStrategyBId, setStrategyBParameters, setStrategyCId,
    setStrategyCParameters, setStrategyAEntryFilterDraft, setStrategyBEntryFilterDraft,
    setStrategyCEntryFilterDraft, setTacticalAllocationMode, setStrategyAAllocationPercent,
    setStrategyBAllocationPercent, setStrategyCAllocationPercent, setAppliedStrategyPlan,
    setAppliedChartRange, setInitialCash, setCommissionPercent, setSlippagePercent,
    savedBacktestGroups, setSavedBacktestsError, setSavedBacktests,
    setExpandedSavedBacktestGroups, savedBacktestRollingSyncRef, savedBacktestFolders,
    setSavedBacktestFolderSaving, setSavedBacktestFolders, setCollapsedSavedBacktestFolderIds,
    savedBacktestFolderSaving, savedBacktestOrderSaving, setSavedBacktestDrag,
    setSavedBacktestDropTarget, savedBacktestDrag, savedBacktests, setSavedBacktestOrderSaving,
  } = researchState;
  const {
    loadSavedBacktests,
  } = researchEffects;
  const {
    clearScreeningPresentationForInstrumentChange, clearMarketSeries,
  } = strategyActions;
  const openSavedBacktest = (saved: SavedBacktestRecord) => {
    setActiveValidatedKey(null);
    setSavedChartOpenRevision((current) => current + 1);
    const savedWorkspaceInterval = DAILY_INTERVAL;
    const restoredStrategyB =
      saved.plan.strategyA &&
      saved.plan.strategyB &&
      areStrategiesEquivalent(
        saved.plan.strategyA.strategyId,
        saved.plan.strategyB.strategyId,
      )
        ? null
        : saved.plan.strategyB;
    const restoredStrategyC =
      saved.plan.strategyC &&
      [saved.plan.strategyA, restoredStrategyB].some(
        (selection) =>
          selection &&
          areStrategiesEquivalent(
            saved.plan.strategyC!.strategyId,
            selection.strategyId,
          ),
      )
        ? null
        : (saved.plan.strategyC ?? null);
    const sameCanonicalInstrument =
      savedBacktestInstrumentKey(saved.instrument) ===
      savedBacktestInstrumentKey(series?.instrument ?? instrument);
    const reusesCurrentSeries = canReuseSavedBacktestMarketSeries(
      saved.instrument,
      series?.instrument ?? instrument,
      series,
      savedWorkspaceInterval,
    );
    if (
      !sameCanonicalInstrument ||
      !reusesCurrentSeries ||
      researchInterval !== savedWorkspaceInterval
    ) {
      clearScreeningPresentationForInstrumentChange();
    }
    if (!sameCanonicalInstrument) {
      visibleInstrumentKeyRef.current = savedBacktestInstrumentKey(
        saved.instrument,
      );
      clearMarketSeries();
      setInstrument(saved.instrument);
    } else if (!reusesCurrentSeries) {
      clearMarketSeries();
      setRefreshVersion((value) => value + 1);
    }
    setStrategyAId(saved.plan.strategyA?.strategyId ?? "");
    setStrategyAParameters(
      saved.plan.strategyA ? { ...saved.plan.strategyA.parameters } : {},
    );
    setStrategyBId(restoredStrategyB?.strategyId ?? "");
    setStrategyBParameters(
      restoredStrategyB ? { ...restoredStrategyB.parameters } : {},
    );
    setStrategyCId(restoredStrategyC?.strategyId ?? "");
    setStrategyCParameters(
      restoredStrategyC ? { ...restoredStrategyC.parameters } : {},
    );
    setStrategyAEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(
        strategyPlanEntryFilter(saved.plan, "strategyA"),
      ),
    );
    setStrategyBEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(
        strategyPlanEntryFilter(saved.plan, "strategyB"),
      ),
    );
    setStrategyCEntryFilterDraft(
      createMovingAverageSlopeFilterDraft(
        strategyPlanEntryFilter(saved.plan, "strategyC"),
      ),
    );
    setTacticalAllocationMode(
      resolveTacticalAllocationMode(saved.plan.tacticalMode),
    );
    const savedStrategyAAllocation = Math.round(
      saved.plan.strategyAAllocation * 100,
    );
    const savedStrategyBAllocation = Math.round(
      saved.plan.strategyBAllocation * 100,
    );
    const savedStrategyCAllocation = Math.round(
      (saved.plan.strategyCAllocation ?? 0) * 100,
    );
    const selectedCount = [
      saved.plan.strategyA,
      restoredStrategyB,
      restoredStrategyC,
    ].filter(Boolean).length;
    const restoredStrategyAAllocation = saved.plan.strategyA
      ? selectedCount === 1
        ? 100
        : savedStrategyAAllocation
      : 0;
    const restoredStrategyBAllocation = restoredStrategyB
      ? selectedCount === 1
        ? 100
        : savedStrategyBAllocation
      : 0;
    const restoredStrategyCAllocation = restoredStrategyC
      ? selectedCount === 1
        ? 100
        : savedStrategyCAllocation
      : 0;
    setStrategyAAllocationPercent(restoredStrategyAAllocation);
    setStrategyBAllocationPercent(restoredStrategyBAllocation);
    setStrategyCAllocationPercent(restoredStrategyCAllocation);
    setAppliedStrategyPlan({
      ...cloneStrategyPlan(saved.plan)!,
      strategyAAllocation: restoredStrategyAAllocation / 100,
      strategyBAllocation: restoredStrategyBAllocation / 100,
      strategyCAllocation: restoredStrategyCAllocation / 100,
    });
    setAppliedChartRange({ kind: "saved-recent" });
    setInitialCash(saved.initialCash);
    setCommissionPercent(saved.commissionPercent);
    setSlippagePercent(saved.slippagePercent);
  };

  const openSavedBacktestGroup = (
    group: (typeof savedBacktestGroups)[number],
  ) => {
    const activeInstrument = series?.instrument ?? instrument;
    const sameCanonicalInstrument =
      savedBacktestInstrumentKey(group.instrument) ===
      savedBacktestInstrumentKey(activeInstrument);
    const reusesCurrentSeries = canReuseSavedBacktestMarketSeries(
      group.instrument,
      activeInstrument,
      series,
      researchInterval,
    );

    if (!sameCanonicalInstrument || !reusesCurrentSeries) {
      clearScreeningPresentationForInstrumentChange();
    }
    if (!sameCanonicalInstrument) {
      visibleInstrumentKeyRef.current = savedBacktestInstrumentKey(
        group.instrument,
      );
      clearMarketSeries();
      setInstrument(group.instrument);
    } else if (!reusesCurrentSeries) {
      clearMarketSeries();
      setRefreshVersion((value) => value + 1);
    }

    setStrategyAId("");
    setStrategyAParameters({});
    setStrategyBId("");
    setStrategyBParameters({});
    setStrategyCId("");
    setStrategyCParameters({});
    setStrategyAAllocationPercent(0);
    setStrategyBAllocationPercent(0);
    setStrategyCAllocationPercent(0);
    setAppliedStrategyPlan(null);
    setAppliedChartRange({ kind: "workspace" });
  };

  const deleteSavedBacktest = async (id: number) => {
    try {
      const response = await fetch(`/api/saved-backtests?id=${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      await loadSavedBacktests();
    } catch {
      setSavedBacktestsError(true);
    }
  };

  const deleteSavedBacktestGroup = async (groupKey: string) => {
    if (!window.confirm(copy.savedBacktests.removeGroupConfirm)) return;
    try {
      const response = await fetch(
        `/api/saved-backtests?instrumentKey=${encodeURIComponent(groupKey)}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      setSavedBacktests((current) =>
        current.filter(
          (record) => savedBacktestInstrumentKey(record.instrument) !== groupKey,
        ),
      );
      setExpandedSavedBacktestGroups((current) =>
        current.filter((key) => key !== groupKey),
      );
      savedBacktestRollingSyncRef.current.delete(groupKey);
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    }
  };

  const strategyShortcutFoldersForGroup = (groupKey: string) =>
    savedBacktestFolders.filter(
      (folder) =>
        folder.scope === "strategy" && folder.contextKey === groupKey,
    );

  const strategyShortcutSectionsForGroup = (
    group: (typeof savedBacktestGroups)[number],
  ) => {
    const folders = strategyShortcutFoldersForGroup(group.key);
    const activeRecords = group.records.filter(
      (record) => record.interval === researchInterval,
    );
    const sections: Array<{
      folder: SavedBacktestFolder | null;
      records: SavedBacktestRecord[];
    }> = folders.map((folder) => ({
      folder,
      records: activeRecords.filter(
        (record) => record.strategyFolderId === folder.id,
      ),
    }));
    const unfiledRecords = activeRecords.filter(
      (record) =>
        !record.strategyFolderId ||
        !folders.some((folder) => folder.id === record.strategyFolderId),
    );
    if (unfiledRecords.length > 0) {
      sections.push({ folder: null, records: unfiledRecords });
    }
    return sections;
  };

  const createSavedBacktestFolder = async (
    scope: SavedBacktestFolder["scope"],
    contextKey = "root",
  ) => {
    const name = window.prompt(
      scope === "instrument"
        ? copy.savedBacktests.createInstrumentFolderPrompt
        : copy.savedBacktests.createStrategyFolderPrompt,
    )?.trim();
    if (!name) return;
    setSavedBacktestFolderSaving(true);
    try {
      const response = await fetch("/api/saved-backtest-folders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, contextKey, name }),
      });
      const payload = (await response.json()) as {
        folder?: SavedBacktestFolder;
      };
      if (!response.ok || !payload.folder) {
        throw new Error("PERSISTENCE_UNAVAILABLE");
      }
      setSavedBacktestFolders((current) => [
        payload.folder!,
        ...current.filter((folder) => folder.id !== payload.folder!.id),
      ]);
      setCollapsedSavedBacktestFolderIds((current) =>
        current.filter((id) => id !== payload.folder!.id),
      );
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const renameSavedBacktestFolder = async (folder: SavedBacktestFolder) => {
    const name = window.prompt(
      copy.savedBacktests.renameFolderPrompt,
      folder.name,
    )?.trim();
    if (!name || name === folder.name) return;
    setSavedBacktestFolderSaving(true);
    try {
      const response = await fetch("/api/saved-backtest-folders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: folder.id, name }),
      });
      const payload = (await response.json()) as {
        folder?: SavedBacktestFolder;
      };
      if (!response.ok || !payload.folder) {
        throw new Error("PERSISTENCE_UNAVAILABLE");
      }
      setSavedBacktestFolders((current) =>
        current.map((item) =>
          item.id === folder.id ? payload.folder! : item,
        ),
      );
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const deleteSavedBacktestFolder = async (folder: SavedBacktestFolder) => {
    if (!window.confirm(copy.savedBacktests.deleteFolderConfirm)) return;
    setSavedBacktestFolderSaving(true);
    try {
      const response = await fetch(
        `/api/saved-backtest-folders?id=${folder.id}`,
        { method: "DELETE" },
      );
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      setSavedBacktestFolders((current) =>
        current.filter((item) => item.id !== folder.id),
      );
      setCollapsedSavedBacktestFolderIds((current) =>
        current.filter((id) => id !== folder.id),
      );
      setSavedBacktests((current) =>
        current.map((record) =>
          folder.scope === "instrument" &&
          record.instrumentFolderId === folder.id
            ? { ...record, instrumentFolderId: null }
            : folder.scope === "strategy" &&
                record.strategyFolderId === folder.id
              ? { ...record, strategyFolderId: null }
              : record,
        ),
      );
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const assignSavedBacktestInstrumentFolder = async (
    instrumentKey: string,
    folderId: number | null,
  ) => {
    setSavedBacktestFolderSaving(true);
    try {
      const response = await fetch("/api/saved-backtest-folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "instrument", instrumentKey, folderId }),
      });
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      setSavedBacktests((current) =>
        current.map((record) =>
          savedBacktestInstrumentKey(record.instrument) === instrumentKey
            ? { ...record, instrumentFolderId: folderId }
            : record,
        ),
      );
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const assignSavedBacktestStrategyFolder = async (
    savedBacktestId: number,
    folderId: number | null,
  ) => {
    setSavedBacktestFolderSaving(true);
    try {
      const response = await fetch("/api/saved-backtest-folders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scope: "strategy",
          savedBacktestId,
          folderId,
        }),
      });
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
      setSavedBacktests((current) =>
        current.map((record) =>
          record.id === savedBacktestId
            ? { ...record, strategyFolderId: folderId }
            : record,
        ),
      );
      setSavedBacktestsError(false);
    } catch {
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const toggleSavedBacktestGroup = (groupKey: string) => {
    setExpandedSavedBacktestGroups((current) =>
      current.includes(groupKey)
        ? current.filter((key) => key !== groupKey)
        : [...current, groupKey],
    );
  };

  const toggleSavedBacktestFolder = (folderId: number) => {
    setCollapsedSavedBacktestFolderIds((current) =>
      current.includes(folderId)
        ? current.filter((id) => id !== folderId)
        : [...current, folderId],
    );
  };

  const startSavedBacktestDrag = (
    event: ReactDragEvent<HTMLElement>,
    drag: SavedBacktestDragState,
  ) => {
    if (
      drag.kind === "folder"
        ? savedBacktestFolderSaving
        : savedBacktestOrderSaving
    ) {
      event.preventDefault();
      return;
    }
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(
      "application/x-quantscope-saved-backtest",
      JSON.stringify(drag),
    );
    setSavedBacktestDrag(drag);
  };

  const finishSavedBacktestDrag = () => {
    setSavedBacktestDrag(null);
    setSavedBacktestDropTarget("");
  };

  const persistSavedBacktestFolderOrder = async (
    nextOrder: SavedBacktestFolder[],
    scope: SavedBacktestFolder["scope"],
    contextKey: string,
  ) => {
    if (
      nextOrder.length !== savedBacktestFolders.length ||
      nextOrder.every(
        (folder, index) => folder.id === savedBacktestFolders[index]?.id,
      )
    ) {
      finishSavedBacktestDrag();
      return;
    }
    const previousOrder = savedBacktestFolders;
    const orderedIds = nextOrder
      .filter(
        (folder) =>
          folder.scope === scope && folder.contextKey === contextKey,
      )
      .map((folder) => folder.id);
    setSavedBacktestFolders(nextOrder);
    setSavedBacktestsError(false);
    setSavedBacktestFolderSaving(true);
    finishSavedBacktestDrag();
    try {
      const response = await fetch("/api/saved-backtest-folders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope, contextKey, orderedIds }),
      });
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
    } catch {
      setSavedBacktestFolders(previousOrder);
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestFolderSaving(false);
    }
  };

  const dropSavedBacktestFolder = (
    event: ReactDragEvent<HTMLElement>,
    targetFolder: SavedBacktestFolder,
  ) => {
    if (savedBacktestDrag?.kind !== "folder") return;
    event.stopPropagation();
    if (
      savedBacktestDrag.folderId === targetFolder.id ||
      savedBacktestDrag.scope !== targetFolder.scope ||
      savedBacktestDrag.contextKey !== targetFolder.contextKey
    ) {
      finishSavedBacktestDrag();
      return;
    }
    event.preventDefault();
    void persistSavedBacktestFolderOrder(
      reorderSavedBacktestFolders(
        savedBacktestFolders,
        targetFolder.scope,
        targetFolder.contextKey,
        savedBacktestDrag.folderId,
        targetFolder.id,
      ),
      targetFolder.scope,
      targetFolder.contextKey,
    );
  };

  const moveSavedBacktestFolderByOffset = (
    folder: SavedBacktestFolder,
    offset: -1 | 1,
  ) => {
    const siblings = savedBacktestFolders.filter(
      (candidate) =>
        candidate.scope === folder.scope &&
        candidate.contextKey === folder.contextKey,
    );
    const folderIndex = siblings.findIndex(
      (candidate) => candidate.id === folder.id,
    );
    const target = siblings[folderIndex + offset];
    if (!target) return;
    void persistSavedBacktestFolderOrder(
      reorderSavedBacktestFolders(
        savedBacktestFolders,
        folder.scope,
        folder.contextKey,
        folder.id,
        target.id,
      ),
      folder.scope,
      folder.contextKey,
    );
  };

  const persistSavedBacktestOrder = async (
    nextOrder: SavedBacktestRecord[],
  ) => {
    if (
      nextOrder.length !== savedBacktests.length ||
      nextOrder.every(
        (record, index) => record.id === savedBacktests[index]?.id,
      )
    ) {
      finishSavedBacktestDrag();
      return;
    }
    const previousOrder = savedBacktests;
    setSavedBacktests(nextOrder);
    setSavedBacktestsError(false);
    setSavedBacktestOrderSaving(true);
    finishSavedBacktestDrag();
    try {
      const response = await fetch("/api/saved-backtests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderedIds: nextOrder.map((record) => record.id),
        }),
      });
      if (!response.ok) throw new Error("PERSISTENCE_UNAVAILABLE");
    } catch {
      setSavedBacktests(previousOrder);
      setSavedBacktestsError(true);
    } finally {
      setSavedBacktestOrderSaving(false);
    }
  };

  const dropSavedBacktestGroup = (
    event: ReactDragEvent<HTMLElement>,
    targetGroupKey: string,
  ) => {
    if (savedBacktestDrag?.kind !== "group") return;
    event.stopPropagation();
    const sourceGroup =
      savedBacktestDrag?.kind === "group"
        ? savedBacktestGroups.find(
            (group) => group.key === savedBacktestDrag.groupKey,
          )
        : undefined;
    const targetGroup = savedBacktestGroups.find(
      (group) => group.key === targetGroupKey,
    );
    if (
      savedBacktestDrag.groupKey === targetGroupKey ||
      (sourceGroup?.instrumentFolderId ?? null) !==
        (targetGroup?.instrumentFolderId ?? null)
    ) {
      finishSavedBacktestDrag();
      return;
    }
    event.preventDefault();
    void persistSavedBacktestOrder(
      reorderSavedBacktestGroups(
        savedBacktests,
        savedBacktestDrag.groupKey,
        targetGroupKey,
      ),
    );
  };

  const dropSavedBacktestRecord = (
    event: ReactDragEvent<HTMLElement>,
    targetGroupKey: string,
    targetRecordId: number,
  ) => {
    if (savedBacktestDrag?.kind !== "record") return;
    event.stopPropagation();
    const draggedRecordId =
      savedBacktestDrag?.kind === "record"
        ? savedBacktestDrag.recordId
        : null;
    const group = savedBacktestGroups.find(
      (candidate) => candidate.key === targetGroupKey,
    );
    const sourceRecord = group?.records.find(
      (record) => record.id === draggedRecordId,
    );
    const targetRecord = group?.records.find(
      (record) => record.id === targetRecordId,
    );
    if (
      savedBacktestDrag.groupKey !== targetGroupKey ||
      savedBacktestDrag.recordId === targetRecordId ||
      (sourceRecord?.strategyFolderId ?? null) !==
        (targetRecord?.strategyFolderId ?? null)
    ) {
      finishSavedBacktestDrag();
      return;
    }
    event.preventDefault();
    void persistSavedBacktestOrder(
      reorderSavedBacktestsWithinGroup(
        savedBacktests,
        targetGroupKey,
        savedBacktestDrag.recordId,
        targetRecordId,
      ),
    );
  };

  const moveSavedBacktestGroupByOffset = (
    groupKey: string,
    offset: -1 | 1,
  ) => {
    const currentGroup = savedBacktestGroups.find(
      (group) => group.key === groupKey,
    );
    const siblingGroups = savedBacktestGroups.filter(
      (group) =>
        (group.instrumentFolderId ?? null) ===
        (currentGroup?.instrumentFolderId ?? null),
    );
    const groupIndex = siblingGroups.findIndex(
      (group) => group.key === groupKey,
    );
    const target = siblingGroups[groupIndex + offset];
    if (!target) return;
    void persistSavedBacktestOrder(
      reorderSavedBacktestGroups(savedBacktests, groupKey, target.key),
    );
  };

  const moveSavedBacktestRecordByOffset = (
    groupKey: string,
    recordId: number,
    offset: -1 | 1,
  ) => {
    const group = savedBacktestGroups.find(
      (candidate) => candidate.key === groupKey,
    );
    const currentRecord = group?.records.find(
      (record) => record.id === recordId,
    );
    const siblingRecords = group?.records.filter(
      (record) =>
        (record.strategyFolderId ?? null) ===
        (currentRecord?.strategyFolderId ?? null),
    );
    const recordIndex =
      siblingRecords?.findIndex((record) => record.id === recordId) ?? -1;
    const target = siblingRecords?.[recordIndex + offset];
    if (!target) return;
    void persistSavedBacktestOrder(
      reorderSavedBacktestsWithinGroup(
        savedBacktests,
        groupKey,
        recordId,
        target.id,
      ),
    );
  };

  return {
    createSavedBacktestFolder, dropSavedBacktestFolder, startSavedBacktestDrag,
    finishSavedBacktestDrag, moveSavedBacktestFolderByOffset, toggleSavedBacktestFolder,
    renameSavedBacktestFolder, deleteSavedBacktestFolder, dropSavedBacktestGroup,
    moveSavedBacktestGroupByOffset, openSavedBacktestGroup, toggleSavedBacktestGroup,
    assignSavedBacktestInstrumentFolder, deleteSavedBacktestGroup,
    strategyShortcutSectionsForGroup, dropSavedBacktestRecord, moveSavedBacktestRecordByOffset,
    openSavedBacktest, assignSavedBacktestStrategyFolder, strategyShortcutFoldersForGroup,
    deleteSavedBacktest,
  };
}
