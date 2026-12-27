import { t } from "ttag";

import { EntityEmptyState } from "metabase/common/components/EntityEmptyState";
import { NotFound } from "metabase/common/components/ErrorPages";
import { PageContainer } from "metabase/common/data-studio/components/PageContainer";
import { usePageTitle } from "metabase/hooks/use-page-title";
import { useSelector } from "metabase/redux";
import { TransformsHeader } from "metabase/transforms/components/TransformsHeader";
import { getIsTransformTableRemappingEnabled } from "metabase/transforms/selectors";
import { Card } from "metabase/ui";
import * as Urls from "metabase/urls";

import { canAccessTransformTableRemappings } from "../../selectors";

export function TransformTableRemappingListPage() {
  const canAccess = useSelector(canAccessTransformTableRemappings);
  usePageTitle(t`Table remapping`);
  const isEnabled = useSelector(getIsTransformTableRemappingEnabled);

  if (!canAccess) {
    return <NotFound />;
  }

  return (
    <PageContainer data-testid="transform-table-remapping-list" gap={0}>
      <TransformsHeader />
      <Card withBorder p={0}>
        {isEnabled ? (
          <EntityEmptyState
            icon="table2"
            title={t`No table remappings yet`}
            description={t`When a transform runs, it writes to a replacement for its target table, and queries read the replacement. Transforms can only run in databases that have table remapping turned on in their settings.`}
          />
        ) : (
          <DisabledEmptyState />
        )}
      </Card>
    </PageContainer>
  );
}

function DisabledEmptyState() {
  return (
    <EntityEmptyState
      icon="table2"
      title={t`Table remapping is turned off`}
      description={t`Turn it on to have each transform write to a replacement for its target table, and queries read the replacement. Transforms can then only run in databases that have table remapping turned on in their settings. In worktrees it's always on.`}
      actionLabel={t`Go to settings`}
      actionUrl={Urls.dataStudioSettings()}
    />
  );
}
