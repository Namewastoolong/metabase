import { useMemo } from "react";
import { t } from "ttag";

import { ListEmptyState } from "metabase/common/components/ListEmptyState";
import { useSelector } from "metabase/redux";
import { TreeTable, useTreeTableInstance } from "metabase/ui";
import type { Database, TransformTableRemapping } from "metabase-types/api";

import { canDeleteTransformTableRemappings } from "../../../selectors";

import { getColumns, getRows } from "./utils";

type TransformTableRemappingTableProps = {
  remappings: TransformTableRemapping[];
  databases: Database[];
  searchQuery: string;
  onDelete: (remapping: TransformTableRemapping) => void;
};

export function TransformTableRemappingTable({
  remappings,
  databases,
  searchQuery,
  onDelete,
}: TransformTableRemappingTableProps) {
  const canDelete = useSelector(canDeleteTransformTableRemappings);
  const rows = useMemo(
    () => getRows(remappings, databases),
    [remappings, databases],
  );
  const columns = useMemo(
    () => getColumns({ canDelete, onDelete }),
    [canDelete, onDelete],
  );

  const treeTableInstance = useTreeTableInstance({
    data: rows,
    columns,
    getNodeId: (row) => String(row.id),
    enableSorting: true,
    globalFilter: searchQuery,
  });

  return (
    <TreeTable
      instance={treeTableInstance}
      emptyState={<ListEmptyState label={t`No table remappings found`} />}
    />
  );
}
