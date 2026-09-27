export function interpretProgress(scoreDelta: number, accuracyDelta: number, zh = false) {
  if (!Number.isFinite(scoreDelta) || !Number.isFinite(accuracyDelta)) return zh ? '数据不完整，先补齐同条件记录。' : 'Incomplete measurements: collect matching records first.';
  if (scoreDelta > 0 && accuracyDelta < 0) return zh
    ? '得分上升但准确率下降，可能是速度与准确率的取舍。保持配置，再以减少失误为目标复测；这还不能证明稳定进步。'
    : 'Score rose while accuracy fell: this may be a speed–accuracy trade-off. Keep the setup and repeat with fewer misses as the goal; this is not yet evidence of lasting improvement.';
  if (scoreDelta < 0 && accuracyDelta > 0) return zh
    ? '准确率提高但得分下降，可能是节奏更谨慎。保持配置，在准确率不下降的前提下逐步恢复节奏。'
    : 'Accuracy rose while score fell: pacing may be more cautious. Keep the setup and rebuild pace without sacrificing accuracy.';
  return zh
    ? '这是两次同条件训练的变化，不是稳定趋势或 CS2 实战进步证明。下一次保持模式、时长、灵敏度和输入一致，确认变化是否重复出现。'
    : 'This is a change between two matching runs, not a lasting trend or proof of CS2 match improvement. Repeat the same mode, duration, sensitivity and input to see whether it persists.';
}
