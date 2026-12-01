import { useState } from "react";
import type { ReactNode } from "react";

import { activities, activityProgress, expeditionPhases, nextStep, phaseIndex } from "../../domain/expedition";
import type { ExpeditionStep } from "../../domain/expedition";
import { activityHints } from "../../domain/questions";
import { DraMiraAvatar } from "../DraMiraAvatar/DraMiraAvatar";
import { PageHeader, PageLayout } from "../PageLayout/PageLayout";
import { ProgressIndicator } from "../ProgressIndicator/ProgressIndicator";
import { StudentWorkStatus } from "../StudentWork/StudentWorkStatus";
import "./ActivityLayout.css";

type ActivityLayoutProps = {
  step: ExpeditionStep;
  frame?: string;
  frameInContent?: boolean;
  title?: string;
  stage?: string;
  guidance?: ReactNode;
  className?: string;
  introductory?: boolean;
  footer?: ReactNode;
  children: ReactNode;
};

export function PhaseTransition({ step, previousStep }: { step: ExpeditionStep; previousStep: ExpeditionStep }) {
  const [dismissed, setDismissed] = useState(false);
  const index = phaseIndex(step);
  const phase = expeditionPhases[index];
  if (dismissed || phase?.first !== step || nextStep(previousStep) !== step) return null;

  return (
    <div className="phase-transition" data-phase={index + 1} aria-hidden="true"
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setDismissed(true);
      }}>
      <div className="phase-transition__card">
        <p>Fase {index + 1}</p>
        <p>{phase.title}</p>
      </div>
    </div>
  );
}

export function ActivityLayout({
  step, frame, frameInContent, title, stage, guidance,
  className, introductory, footer, children,
}: ActivityLayoutProps) {
  const activity = activities.find(({ id }) => id === step);
  const progress = activityProgress(step);
  const phaseNumber = phaseIndex(step);
  const phase = expeditionPhases[phaseNumber];
  const hint = activityHints[step];
  const header = (
    <PageHeader title={title ?? activity?.title} label={phase ? `Fase ${phaseNumber + 1} · ${phase.title}` : stage}>
      {phase && <>
        <ProgressIndicator {...progress} />
        <p className="activity-position">Atividade {progress.completed + 1} de {progress.total}</p>
      </>}
    </PageHeader>
  );

  return (
    <PageLayout
      frame={frameInContent ? undefined : frame ?? activity?.frame}
      theme={introductory ? "intro" : "expedition"}
      phase={phase ? phaseNumber + 1 : undefined}
      className={className}
      header={header}
      footer={footer}
    >
      {phase?.first === step && <p className="activity-objective">{phase.objective}</p>}
      {guidance && <aside className="activity-guide" aria-label="Orientação da Dra. Mira">
        <DraMiraAvatar />
        <div className="activity-guide__message">
          <p className="activity-guide__name">Dra. Mira</p>
          <p>{guidance}</p>
        </div>
      </aside>}
      {hint && <details className="activity-hint">
        <summary><span aria-hidden="true">💡</span> Dica da Dra. Mira</summary>
        <p>{hint}</p>
      </details>}
      {children}
      <StudentWorkStatus />
    </PageLayout>
  );
}
