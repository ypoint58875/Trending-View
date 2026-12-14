import { ValidatedCycleShortcuts } from "../components/ValidatedCycleShortcuts";
import {
  Bookmark, ChevronDown, ChevronRight, Folder, FolderPlus, GripVertical, LoaderCircle, Save,
  Pencil, Trash2,
} from "lucide-react";
import Link from "next/link";
import { zhCN as copy } from "../i18n/zh-CN";
import { resolveSavedBacktestReturnDisplay, strategyPlansEqual } from "@/lib/analysis/saved-backtests";
import {
  strategyPlanPresentation, formatNumber, DAILY_INTERVAL, formatPercent,
} from "./workspace-shared";
import type { useResearchState } from "./useResearchState";
import type { useStrategyAnalysis } from "./useStrategyAnalysis";
import type { useStrategyActions } from "./useStrategyActions";
import type { useShortcutActions } from "./useShortcutActions";
import type { useResearchResults } from "./useResearchResults";

interface Props {
  researchState: ReturnType<typeof useResearchState>;
  strategyAnalysis: ReturnType<typeof useStrategyAnalysis>;
  strategyActions: ReturnType<typeof useStrategyActions>;
  shortcutActions: ReturnType<typeof useShortcutActions>;
  researchResults: ReturnType<typeof useResearchResults>;
}

export function SavedShortcuts({ researchState, strategyAnalysis, strategyActions, shortcutActions, researchResults }: Props) {
  const {
    saveStatus, savedBacktestFolderSaving, validatedCycles, orphanCycles,
    contextMarketSeriesForRecord, activeValidatedKey, cycleSyncNotice, cycleSyncNeedsRepair,
    savedBacktestsLoading, savedBacktests, savedBacktestFolders, savedBacktestsError,
    savedBacktestInstrumentSections, collapsedSavedBacktestFolderIds, savedBacktestDrag,
    savedBacktestDropTarget, setSavedBacktestDropTarget, expandedSavedBacktestGroups,
    savedBacktestGroups, savedBacktestOrderSaving, researchInterval, instrumentShortcutFolders,
    cyclesForInstrument, instrument, appliedStrategyPlan, initialCash, commissionPercent,
    slippagePercent,
  } = researchState;
  const {
    savedShortcutBacktest,
  } = strategyAnalysis;
  const {
    saveCurrentBacktest,
  } = strategyActions;
  const {
    createSavedBacktestFolder, dropSavedBacktestFolder, startSavedBacktestDrag,
    finishSavedBacktestDrag, moveSavedBacktestFolderByOffset, toggleSavedBacktestFolder,
    renameSavedBacktestFolder, deleteSavedBacktestFolder, dropSavedBacktestGroup,
    moveSavedBacktestGroupByOffset, openSavedBacktestGroup, toggleSavedBacktestGroup,
    assignSavedBacktestInstrumentFolder, deleteSavedBacktestGroup,
    strategyShortcutSectionsForGroup, dropSavedBacktestRecord, moveSavedBacktestRecordByOffset,
    openSavedBacktest, assignSavedBacktestStrategyFolder, strategyShortcutFoldersForGroup,
    deleteSavedBacktest,
  } = shortcutActions;
  const {
    openValidatedCycle, activeInstrument, savedBacktestRelativeLongStrategies,
    savedBacktestRollingMetrics, savedBacktestLiveGuidance,
  } = researchResults;
  return (
    <aside className="saved-shortcuts-panel panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">{copy.savedBacktests.eyebrow}</span>
          <strong>{copy.savedBacktests.title}</strong>
        </div>
        <div className="saved-shortcuts-save">
          <button
            className={`save-backtest-button ${saveStatus}`}
            type="button"
            disabled={!savedShortcutBacktest || saveStatus === "saving"}
            onClick={() => void saveCurrentBacktest()}
            aria-label={copy.savedBacktests.save}
            title={copy.savedBacktests.save}
          >
            {saveStatus === "saving" ? (
              <LoaderCircle className="spin" size={14} />
            ) : (
              <Save size={14} />
            )}
            <span>
              {saveStatus === "saving"
                ? copy.savedBacktests.saving
                : saveStatus === "saved"
                  ? copy.savedBacktests.saved
                  : saveStatus === "error"
                    ? copy.savedBacktests.saveError
                    : copy.savedBacktests.save}
              </span>
          </button>
          <button
            className="saved-shortcut-folder-create"
            type="button"
            disabled={savedBacktestFolderSaving}
            onClick={() => void createSavedBacktestFolder("instrument")}
            aria-label={copy.savedBacktests.createInstrumentFolder}
            title={copy.savedBacktests.createInstrumentFolder}
          >
            <FolderPlus size={15} />
          </button>
          <Bookmark size={19} />
        </div>
      </div>

      <section
        className="saved-backtest-shortcuts"
        aria-label={copy.savedBacktests.title}
      >
        {validatedCycles.error && <div role="alert">{copy.validatedCycle.errors.storage}</div>}
        {orphanCycles.length > 0 && <div className="saved-shortcut-group">
          <strong>{orphanCycles[0]!.series.instrument.name}</strong>
          <ValidatedCycleShortcuts records={orphanCycles} error={false} embedded marketSeriesForRecord={contextMarketSeriesForRecord}
            activeKey={activeValidatedKey} onOpen={openValidatedCycle} />
        </div>}
        {cycleSyncNotice && <div className="saved-shortcuts-state" role="status">
          {cycleSyncNotice}
          {cycleSyncNeedsRepair && <Link href="/strategy-validation">{copy.validatedCycle.repair}</Link>}
        </div>}
        {savedBacktestsLoading ? (
          <div className="saved-shortcuts-state">
            <LoaderCircle className="spin" size={14} />
            {copy.savedBacktests.loading}
          </div>
        ) : savedBacktests.length === 0 && savedBacktestFolders.length === 0 ? (
          <div className="saved-shortcuts-state">
            {savedBacktestsError
              ? copy.savedBacktests.loadError
              : copy.savedBacktests.empty}
          </div>
        ) : (
          <div className="saved-shortcuts-list">
            {savedBacktestsError && (
              <div className="saved-shortcuts-inline-error" role="status">
                {copy.savedBacktests.loadError}
              </div>
            )}
            {savedBacktestInstrumentSections.map((section) => {
              const folderExpanded = section.folder
                ? !collapsedSavedBacktestFolderIds.includes(
                    section.folder.id,
                  )
                : true;
              const folderPanelId = section.folder
                ? `saved-backtest-folder-${section.folder.id}`
                : undefined;
              const folderDropKey = section.folder
                ? `folder:${section.folder.id}`
                : "";
              return (
                <div
                  className={`saved-shortcut-folder-section ${
                    section.folder ? "filed" : "unfiled"
                  } ${
                    section.folder &&
                    savedBacktestDrag?.kind === "folder" &&
                    savedBacktestDrag.folderId === section.folder.id
                      ? "dragging"
                      : ""
                  } ${
                    section.folder &&
                    savedBacktestDropTarget === folderDropKey
                      ? "drag-over"
                      : ""
                  }`}
                  key={
                    section.folder
                      ? `folder-${section.folder.id}`
                      : "unfiled"
                  }
                  onDragOver={(event) => {
                    if (
                      section.folder &&
                      savedBacktestDrag?.kind === "folder" &&
                      savedBacktestDrag.folderId !== section.folder.id &&
                      savedBacktestDrag.scope === section.folder.scope &&
                      savedBacktestDrag.contextKey ===
                        section.folder.contextKey
                    ) {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setSavedBacktestDropTarget(folderDropKey);
                    }
                  }}
                  onDrop={(event) => {
                    if (section.folder) {
                      dropSavedBacktestFolder(event, section.folder);
                    }
                  }}
                >
                  {section.folder && (
                    <div className="saved-shortcut-folder-heading">
                      <button
                        className="saved-shortcut-folder-drag-handle"
                        type="button"
                        draggable={!savedBacktestFolderSaving}
                        onDragStart={(event) =>
                          startSavedBacktestDrag(event, {
                            kind: "folder",
                            folderId: section.folder!.id,
                            scope: section.folder!.scope,
                            contextKey: section.folder!.contextKey,
                          })
                        }
                        onDragEnd={finishSavedBacktestDrag}
                        onKeyDown={(event) => {
                          if (event.key === "ArrowUp") {
                            event.preventDefault();
                            moveSavedBacktestFolderByOffset(
                              section.folder!,
                              -1,
                            );
                          } else if (event.key === "ArrowDown") {
                            event.preventDefault();
                            moveSavedBacktestFolderByOffset(
                              section.folder!,
                              1,
                            );
                          }
                        }}
                        aria-label={`${copy.savedBacktests.reorderFolder} ${section.folder.name}`}
                      >
                        <GripVertical size={13} />
                      </button>
                      <button
                        className="saved-shortcut-folder-toggle"
                        type="button"
                        onClick={() =>
                          toggleSavedBacktestFolder(section.folder!.id)
                        }
                        aria-expanded={folderExpanded}
                        aria-controls={folderPanelId}
                      >
                        {folderExpanded ? (
                          <ChevronDown size={13} />
                        ) : (
                          <ChevronRight size={13} />
                        )}
                        <Folder size={14} aria-hidden="true" />
                        <strong>{section.folder.name}</strong>
                        <small>
                          {section.groups.length > 0
                            ? `${section.groups.length}`
                            : copy.savedBacktests.emptyFolder}
                        </small>
                      </button>
                      <button
                        className="saved-shortcut-folder-edit"
                        type="button"
                        disabled={savedBacktestFolderSaving}
                        onClick={() =>
                          void renameSavedBacktestFolder(section.folder!)
                        }
                        aria-label={`${copy.savedBacktests.renameFolder} ${section.folder.name}`}
                        title={copy.savedBacktests.renameFolder}
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        className="saved-shortcut-folder-delete"
                        type="button"
                        disabled={savedBacktestFolderSaving}
                        onClick={() =>
                          void deleteSavedBacktestFolder(section.folder!)
                        }
                        aria-label={`${copy.savedBacktests.deleteFolder} ${section.folder.name}`}
                        title={copy.savedBacktests.deleteFolder}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                  {folderExpanded && (
                    <div
                      className="saved-shortcut-folder-contents"
                      id={folderPanelId}
                    >
                      {section.groups.map((group) => {
              const expanded =
                expandedSavedBacktestGroups.includes(group.key);
              const groupPanelId = `saved-backtest-group-${group.key.replace(
                /[^A-Za-z0-9_-]/g,
                "-",
              )}`;
              const groupDropKey = `group:${group.key}`;
              return (
                <div
                  className={`saved-shortcut-group ${
                    savedBacktestDrag?.kind === "group" &&
                    savedBacktestDrag.groupKey === group.key
                      ? "dragging"
                      : ""
                  } ${
                    savedBacktestDropTarget === groupDropKey
                      ? "drag-over"
                      : ""
                  }`}
                  key={group.key}
                  onDragOver={(event) => {
                    const sourceGroup =
                      savedBacktestDrag?.kind === "group"
                        ? savedBacktestGroups.find(
                            (candidate) =>
                              candidate.key ===
                              savedBacktestDrag.groupKey,
                          )
                        : undefined;
                    if (
                      savedBacktestDrag?.kind === "group" &&
                      savedBacktestDrag.groupKey !== group.key &&
                      (sourceGroup?.instrumentFolderId ?? null) ===
                        (group.instrumentFolderId ?? null)
                    ) {
                      event.preventDefault();
                      event.dataTransfer.dropEffect = "move";
                      setSavedBacktestDropTarget(groupDropKey);
                    }
                  }}
                  onDrop={(event) =>
                    dropSavedBacktestGroup(event, group.key)
                  }
                >
                  <div className="saved-shortcut-group-heading">
                    <button
                      className="saved-shortcut-drag-handle"
                      type="button"
                      draggable={!savedBacktestOrderSaving}
                      onDragStart={(event) =>
                        startSavedBacktestDrag(event, {
                          kind: "group",
                          groupKey: group.key,
                        })
                      }
                      onDragEnd={finishSavedBacktestDrag}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowUp") {
                          event.preventDefault();
                          moveSavedBacktestGroupByOffset(group.key, -1);
                        } else if (event.key === "ArrowDown") {
                          event.preventDefault();
                          moveSavedBacktestGroupByOffset(group.key, 1);
                        }
                      }}
                      aria-label={`${copy.savedBacktests.reorderGroup} ${group.instrument.name}`}
                    >
                      <GripVertical size={14} />
                    </button>
                    <button
                      className="saved-shortcut-group-toggle"
                      type="button"
                      onClick={() => {
                        openSavedBacktestGroup(group);
                        toggleSavedBacktestGroup(group.key);
                      }}
                      aria-expanded={expanded}
                      aria-controls={groupPanelId}
                      aria-label={`${copy.savedBacktests.openCleanChart} ${group.instrument.name}`}
                      title={copy.savedBacktests.openCleanChart}
                    >
                      {expanded ? (
                        <ChevronDown size={14} />
                      ) : (
                        <ChevronRight size={14} />
                      )}
                      <span>
                        <strong>{group.instrument.name}</strong>
                        <small>
                          {group.instrument.exchange}:
                          {group.instrument.code}
                        </small>
                      </span>
                      <b>
                        {
                          group.records.filter(
                            (record) =>
                              record.interval === researchInterval,
                          ).length
                        }
                        {copy.savedBacktests.savedPlans}
                      </b>
                    </button>
                    <select
                      className="saved-shortcut-folder-select"
                      value={group.instrumentFolderId ?? ""}
                      disabled={savedBacktestFolderSaving}
                      onChange={(event) =>
                        void assignSavedBacktestInstrumentFolder(
                          group.key,
                          event.target.value
                            ? Number(event.target.value)
                            : null,
                        )
                      }
                      aria-label={`${copy.savedBacktests.moveToFolder} ${group.instrument.name}`}
                      title={copy.savedBacktests.instrumentFolder}
                    >
                      <option value="">{copy.savedBacktests.unfiled}</option>
                      {instrumentShortcutFolders.map((folder) => (
                        <option key={folder.id} value={folder.id}>
                          {folder.name}
                        </option>
                      ))}
                    </select>
                    <button
                      className="saved-shortcut-group-folder-create"
                      type="button"
                      disabled={savedBacktestFolderSaving}
                      onClick={() =>
                        void createSavedBacktestFolder("strategy", group.key)
                      }
                      aria-label={`${copy.savedBacktests.createStrategyFolder} ${group.instrument.name}`}
                      title={copy.savedBacktests.createStrategyFolder}
                    >
                      <FolderPlus size={13} />
                    </button>
                    <button
                      className="saved-shortcut-group-delete"
                      type="button"
                      onClick={() =>
                        void deleteSavedBacktestGroup(group.key)
                      }
                      aria-label={`${copy.savedBacktests.removeGroup} ${group.instrument.name}`}
                      title={copy.savedBacktests.removeGroup}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {expanded && (
                    <div
                      className="saved-shortcut-group-records"
                      id={groupPanelId}
                    >
                      <ValidatedCycleShortcuts records={cyclesForInstrument(group.instrument)} error={false} embedded marketSeriesForRecord={contextMarketSeriesForRecord}
                        activeKey={activeValidatedKey} onOpen={openValidatedCycle} />
                      {strategyShortcutSectionsForGroup(group).map(
                        (strategySection) => {
                          const strategyFolderExpanded =
                            strategySection.folder
                              ? !collapsedSavedBacktestFolderIds.includes(
                                  strategySection.folder.id,
                                )
                              : true;
                          const strategyFolderPanelId =
                            strategySection.folder
                              ? `saved-backtest-folder-${strategySection.folder.id}`
                              : undefined;
                          const strategyFolderDropKey =
                            strategySection.folder
                              ? `folder:${strategySection.folder.id}`
                              : "";
                          return (
                            <div
                              className={`saved-shortcut-strategy-folder-section ${
                                strategySection.folder
                                  ? "filed"
                                  : "unfiled"
                              } ${
                                strategySection.folder &&
                                savedBacktestDrag?.kind === "folder" &&
                                savedBacktestDrag.folderId ===
                                  strategySection.folder.id
                                  ? "dragging"
                                  : ""
                              } ${
                                strategySection.folder &&
                                savedBacktestDropTarget ===
                                  strategyFolderDropKey
                                  ? "drag-over"
                                  : ""
                              }`}
                              key={
                                strategySection.folder
                                  ? `strategy-folder-${strategySection.folder.id}`
                                  : `strategy-unfiled-${group.key}`
                              }
                              onDragOver={(event) => {
                                if (
                                  strategySection.folder &&
                                  savedBacktestDrag?.kind === "folder" &&
                                  savedBacktestDrag.folderId !==
                                    strategySection.folder.id &&
                                  savedBacktestDrag.scope ===
                                    strategySection.folder.scope &&
                                  savedBacktestDrag.contextKey ===
                                    strategySection.folder.contextKey
                                ) {
                                  event.preventDefault();
                                  event.dataTransfer.dropEffect = "move";
                                  setSavedBacktestDropTarget(
                                    strategyFolderDropKey,
                                  );
                                }
                              }}
                              onDrop={(event) => {
                                if (strategySection.folder) {
                                  dropSavedBacktestFolder(
                                    event,
                                    strategySection.folder,
                                  );
                                }
                              }}
                            >
                              {strategySection.folder && (
                                <div className="saved-shortcut-strategy-folder-heading">
                                  <button
                                    className="saved-shortcut-folder-drag-handle"
                                    type="button"
                                    draggable={!savedBacktestFolderSaving}
                                    onDragStart={(event) =>
                                      startSavedBacktestDrag(event, {
                                        kind: "folder",
                                        folderId:
                                          strategySection.folder!.id,
                                        scope:
                                          strategySection.folder!.scope,
                                        contextKey:
                                          strategySection.folder!
                                            .contextKey,
                                      })
                                    }
                                    onDragEnd={finishSavedBacktestDrag}
                                    onKeyDown={(event) => {
                                      if (event.key === "ArrowUp") {
                                        event.preventDefault();
                                        moveSavedBacktestFolderByOffset(
                                          strategySection.folder!,
                                          -1,
                                        );
                                      } else if (
                                        event.key === "ArrowDown"
                                      ) {
                                        event.preventDefault();
                                        moveSavedBacktestFolderByOffset(
                                          strategySection.folder!,
                                          1,
                                        );
                                      }
                                    }}
                                    aria-label={`${copy.savedBacktests.reorderFolder} ${strategySection.folder.name}`}
                                  >
                                    <GripVertical size={12} />
                                  </button>
                                  <button
                                    className="saved-shortcut-folder-toggle"
                                    type="button"
                                    onClick={() =>
                                      toggleSavedBacktestFolder(
                                        strategySection.folder!.id,
                                      )
                                    }
                                    aria-expanded={strategyFolderExpanded}
                                    aria-controls={strategyFolderPanelId}
                                  >
                                    {strategyFolderExpanded ? (
                                      <ChevronDown size={12} />
                                    ) : (
                                      <ChevronRight size={12} />
                                    )}
                                    <Folder size={13} aria-hidden="true" />
                                    <strong>
                                      {strategySection.folder.name}
                                    </strong>
                                    <small>
                                      {strategySection.records.length > 0
                                        ? `${strategySection.records.length}`
                                        : copy.savedBacktests.emptyFolder}
                                    </small>
                                  </button>
                                  <button
                                    className="saved-shortcut-folder-edit"
                                    type="button"
                                    disabled={savedBacktestFolderSaving}
                                    onClick={() =>
                                      void renameSavedBacktestFolder(
                                        strategySection.folder!,
                                      )
                                    }
                                    aria-label={`${copy.savedBacktests.renameFolder} ${strategySection.folder.name}`}
                                    title={copy.savedBacktests.renameFolder}
                                  >
                                    <Pencil size={11} />
                                  </button>
                                  <button
                                    className="saved-shortcut-folder-delete"
                                    type="button"
                                    disabled={savedBacktestFolderSaving}
                                    onClick={() =>
                                      void deleteSavedBacktestFolder(
                                        strategySection.folder!,
                                      )
                                    }
                                    aria-label={`${copy.savedBacktests.deleteFolder} ${strategySection.folder.name}`}
                                    title={copy.savedBacktests.deleteFolder}
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              )}
                              {strategyFolderExpanded && (
                                <div
                                  className="saved-shortcut-folder-contents"
                                  id={strategyFolderPanelId}
                                >
                                  {strategySection.records.map((saved, index) => {
                        const requestedInstrumentActive =
                          saved.instrument.secid === instrument.secid &&
                          saved.instrument.provider ===
                            instrument.provider;
                        const resolvedInstrumentActive =
                          saved.instrument.secid ===
                            activeInstrument.secid &&
                          saved.instrument.provider ===
                            activeInstrument.provider;
                        const active =
                          (requestedInstrumentActive ||
                            resolvedInstrumentActive) &&
                          saved.interval === researchInterval &&
                          appliedStrategyPlan !== null &&
                          strategyPlansEqual(
                            saved.plan,
                            appliedStrategyPlan,
                          ) &&
                          saved.initialCash === initialCash &&
                          saved.commissionPercent ===
                            commissionPercent &&
                          saved.slippagePercent === slippagePercent;
                        const strategyPresentation = strategyPlanPresentation(
                          saved.plan,
                          savedBacktestRelativeLongStrategies.get(
                            saved.id,
                          ),
                        );
                        const strategyLabel = strategyPresentation.shortName;
                        const recordDropKey = `record:${saved.id}`;
                        const rollingMetrics =
                          savedBacktestRollingMetrics.get(saved.id) ??
                          null;
                        const shortcutGuidance =
                          savedBacktestLiveGuidance.get(saved.id) ??
                          null;
                        const displayedReturn =
                          resolveSavedBacktestReturnDisplay(
                            rollingMetrics,
                            saved.metrics,
                            saved.rollingTotalReturn,
                          );
                        return (
                          <div
                            className={`saved-shortcut ${
                              active
                                ? "active"
                                : ""
                            } ${
                              savedBacktestDrag?.kind === "record" &&
                              savedBacktestDrag.recordId === saved.id
                                ? "dragging"
                                : ""
                            } ${
                              savedBacktestDropTarget === recordDropKey
                                ? "drag-over"
                                : ""
                            }`}
                            key={saved.id}
                            onDragOver={(event) => {
                              const draggedRecordId =
                                savedBacktestDrag?.kind === "record"
                                  ? savedBacktestDrag.recordId
                                  : null;
                              const sourceRecord = group.records.find(
                                (record) =>
                                  record.id === draggedRecordId,
                              );
                              if (
                                savedBacktestDrag?.kind === "record" &&
                                savedBacktestDrag.groupKey === group.key &&
                                savedBacktestDrag.recordId !== saved.id &&
                                (sourceRecord?.strategyFolderId ?? null) ===
                                  (saved.strategyFolderId ?? null)
                              ) {
                                event.preventDefault();
                                event.dataTransfer.dropEffect = "move";
                                setSavedBacktestDropTarget(recordDropKey);
                              }
                            }}
                            onDrop={(event) =>
                              dropSavedBacktestRecord(
                                event,
                                group.key,
                                saved.id,
                              )
                            }
                          >
                            <button
                              className="saved-shortcut-drag-handle"
                              type="button"
                              draggable={!savedBacktestOrderSaving}
                              onDragStart={(event) =>
                                startSavedBacktestDrag(event, {
                                  kind: "record",
                                  groupKey: group.key,
                                  recordId: saved.id,
                                })
                              }
                              onDragEnd={finishSavedBacktestDrag}
                              onKeyDown={(event) => {
                                if (event.key === "ArrowUp") {
                                  event.preventDefault();
                                  moveSavedBacktestRecordByOffset(
                                    group.key,
                                    saved.id,
                                    -1,
                                  );
                                } else if (
                                  event.key === "ArrowDown"
                                ) {
                                  event.preventDefault();
                                  moveSavedBacktestRecordByOffset(
                                    group.key,
                                    saved.id,
                                    1,
                                  );
                                }
                              }}
                              aria-label={`${copy.savedBacktests.reorderRecord} ${strategyPresentation.fullName}`}
                            >
                              <GripVertical size={12} />
                            </button>
                            <button
                              className="saved-shortcut-main"
                              type="button"
                              onClick={() => openSavedBacktest(saved)}
                              aria-label={`${copy.savedBacktests.open} ${group.instrument.name} ${strategyPresentation.fullName}`}
                            >
                              <span className="saved-shortcut-name">
                                <span className="saved-shortcut-number">
                                  {index + 1}.
                                </span>
                                <strong title={strategyPresentation.fullName}>
                                  {strategyLabel}
                                </strong>
                              </span>
                              {shortcutGuidance ? (
                                <span className="saved-shortcut-guidance">
                                  {shortcutGuidance.strategyCount >= 3 ? (
                                    <>
                                      <small>
                                        <span>{copy.savedBacktests.currentPosition}：</span>
                                        <b className={`position-value ${shortcutGuidance.currentAllocation > 0 ? "positive" : "negative"}`}>
                                          {Math.round(shortcutGuidance.currentAllocation * 100)}%
                                        </b>
                                      </small>
                                      <small>
                                        <span>{copy.savedBacktests.supportStrength}：</span>
                                        <b>{shortcutGuidance.activeTacticalStrategyCount}/{shortcutGuidance.tacticalStrategyCount} · {copy.savedBacktests.supportWeight} {Math.round(shortcutGuidance.tacticalSupport * 100)}%</b>
                                      </small>
                                      <small>
                                        <span>{copy.savedBacktests.currentAction}：</span>
                                        <b>
                                          {shortcutGuidance.targetAllocation > shortcutGuidance.currentAllocation + 1e-10
                                            ? shortcutGuidance.currentAllocation <= 0
                                              ? copy.savedBacktests.pendingEstablish
                                              : copy.savedBacktests.pendingIncrease
                                            : shortcutGuidance.targetAllocation < shortcutGuidance.currentAllocation - 1e-10
                                              ? shortcutGuidance.targetAllocation <= 0
                                                ? copy.savedBacktests.pendingClear
                                                : copy.savedBacktests.pendingReduce
                                              : shortcutGuidance.currentAllocation > 0
                                                ? copy.savedBacktests.continueHolding
                                                : copy.savedBacktests.continueWaiting}
                                        </b>
                                      </small>
                                      <small>
                                        <span>{copy.savedBacktests.exitCondition}：</span>
                                        <b>{shortcutGuidance.coreActive ? copy.savedBacktests.coreHolding : copy.savedBacktests.coreFlat} · {copy.savedBacktests.volatilityCap} {Math.round(shortcutGuidance.volatilityRiskCap * 100)}%</b>
                                      </small>
                                    </>
                                  ) : (
                                    <small>
                                      <span>{copy.savedBacktests.currentPosition}：</span>
                                      <b className={`position-value ${shortcutGuidance.currentAllocation > 0 ? "positive" : "negative"}`}>
                                        {Math.round(shortcutGuidance.currentAllocation * 100)}%
                                      </b>
                                    </small>
                                  )}
                                  {shortcutGuidance.orderPrices.flatMap((order) => [
                                    <small className="entry-price" key={`${order.slot}-entry`}>
                                      <span>{order.slot}{copy.savedBacktests.entryPrice}：</span>
                                      <b>
                                        {order.entryPrice !== null
                                          ? formatNumber(order.entryPrice)
                                          : order.pendingNextOpenAction === "buy"
                                            ? copy.liveGuidance.pendingNextOpen.buy
                                            : copy.common.unavailable}
                                      </b>
                                    </small>,
                                    <small className="exit-price" key={`${order.slot}-exit`}>
                                      <span>{order.slot}{copy.savedBacktests.exitPrice}：</span>
                                      <b>
                                        {order.exitPrice !== null
                                          ? formatNumber(order.exitPrice)
                                          : order.pendingNextOpenAction === "sell"
                                            ? copy.liveGuidance.pendingNextOpen.sell
                                            : copy.common.unavailable}
                                      </b>
                                    </small>,
                                  ])}
                                </span>
                              ) : null}
                              {saved.interval !== DAILY_INTERVAL && (
                                <span className="saved-shortcut-legacy">
                                  {
                                    copy.savedBacktests
                                      .legacyIntervalPrefix
                                  }{" "}
                                  {copy.intervals[saved.interval]}{" "}
                                  {
                                    copy.savedBacktests
                                      .legacyIntervalSuffix
                                  }
                                </span>
                              )}
                            </button>
                            <span className="saved-shortcut-outcome">
                              <b
                                className={
                                  displayedReturn.totalReturn >= 0
                                    ? "positive"
                                    : "negative"
                                }
                              >
                                {formatPercent(
                                  displayedReturn.totalReturn,
                                  true,
                                )}
                              </b>
                            </span>
                            <select
                              className="saved-shortcut-folder-select strategy"
                              value={saved.strategyFolderId ?? ""}
                              disabled={savedBacktestFolderSaving}
                              onChange={(event) =>
                                void assignSavedBacktestStrategyFolder(
                                  saved.id,
                                  event.target.value
                                    ? Number(event.target.value)
                                    : null,
                                )
                              }
                              aria-label={`${copy.savedBacktests.moveToFolder} ${strategyLabel}`}
                              title={copy.savedBacktests.strategyFolder}
                            >
                              <option value="">
                                {copy.savedBacktests.unfiled}
                              </option>
                              {strategyShortcutFoldersForGroup(
                                group.key,
                              ).map((folder) => (
                                <option key={folder.id} value={folder.id}>
                                  {folder.name}
                                </option>
                              ))}
                            </select>
                            <button
                              className="saved-shortcut-delete"
                              type="button"
                              onClick={() =>
                                void deleteSavedBacktest(saved.id)
                              }
                              aria-label={`${copy.savedBacktests.remove} ${group.instrument.name} ${strategyLabel}`}
                              title={copy.savedBacktests.remove}
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                          );
                        },
                      )}
                    </div>
                  )}
                </div>
              );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </aside>
  );
}
