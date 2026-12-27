import { t } from "ttag";

import { useHasTokenFeature } from "metabase/common/hooks";
import { getUserIsAdmin } from "metabase/current-user";
import { useSelector } from "metabase/redux";
import { useSetting } from "metabase/settings";

import type { DataStudioSetting } from "../../types";

export function useDataStudioSettings(): DataStudioSetting[] {
  const isAdmin = useSelector(getUserIsAdmin);
  const isTransformsSetupComplete = useSetting("transforms-setup-complete");
  const areTransformsEnabled = useSetting("transforms-enabled");
  const hasTransformTableRemapping = useHasTokenFeature(
    "transform-table-remapping",
  );
  const isTransformTableRemappingEnabled = useSetting(
    "transform-table-remapping-enabled",
  );

  const settings: DataStudioSetting[] = [];

  if (isAdmin && isTransformsSetupComplete) {
    settings.push({
      key: "transforms-enabled",
      value: areTransformsEnabled,
      name: t`Transforms`,
      description: t`When enabled, data analysts and admins can write, schedule and run transforms.
Disabling this feature will hide all transform features, prevent transform editing or creation, and prevent any new runs.`,
    });
  }

  if (isAdmin && hasTransformTableRemapping) {
    settings.push({
      key: "transform-table-remapping-enabled",
      value: isTransformTableRemappingEnabled ?? false,
      name: t`Transform table remapping`,
      description: t`When enabled, transforms write to replacement tables, and queries read those instead of the original tables. In worktrees this is always on.
Transforms can only run in databases that have table remapping turned on in their settings.`,
    });
  }

  return settings;
}
