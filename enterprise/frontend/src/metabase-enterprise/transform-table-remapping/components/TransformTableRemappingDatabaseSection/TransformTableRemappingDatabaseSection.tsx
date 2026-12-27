import { useState } from "react";
import { jt, t } from "ttag";
import _ from "underscore";

import {
  Description,
  Error,
  Label,
} from "metabase/admin/databases/components/DatabaseFeatureComponents";
import { DatabaseInfoSection } from "metabase/admin/databases/components/DatabaseInfoSection";
import { useListSyncableDatabaseSchemasQuery } from "metabase/api";
import { getErrorMessage } from "metabase/api/utils/errors";
import type { TransformTableRemappingDatabaseSectionProps } from "metabase/plugins";
import {
  Box,
  Flex,
  Loader,
  Select,
  SelectItem,
  Switch,
  Text,
} from "metabase/ui";
import type {
  DatabaseId,
  DatabaseSettings,
  SchemaName,
} from "metabase-types/api";

const ENABLED_SETTING = "database-transform-table-remapping-enabled";
const SCHEMA_SETTING = "database-transform-table-remapping-schema";

export function TransformTableRemappingDatabaseSection({
  database,
  settingsAvailable,
  updateDatabase,
}: TransformTableRemappingDatabaseSectionProps) {
  const isEnabled = database.settings?.[ENABLED_SETTING] ?? false;
  const schema = database.settings?.[SCHEMA_SETTING] ?? null;
  const [error, setError] = useState<string | null>(null);

  if (
    !database["can-manage"] ||
    !settingsAvailable?.[ENABLED_SETTING]?.enabled
  ) {
    return null;
  }

  const handleChange = async (settings: DatabaseSettings) => {
    setError(null);
    try {
      await updateDatabase({ id: database.id, settings });
    } catch (error) {
      setError(getErrorMessage(error));
    }
  };

  return (
    <DatabaseInfoSection
      name={t`Transform table remapping`}
      description={t`Let transforms write to replacement tables, and queries read those, so the original tables don't change. This applies in worktrees, and everywhere when transform table remapping is turned on in the Data Studio settings.`}
      data-testid="transform-table-remapping-database-section"
    >
      <Flex align="center" justify="space-between" mb="xxs">
        <Label htmlFor="transform-table-remapping-toggle">
          {t`Remap the target tables of transforms`}
        </Label>
        <Switch
          id="transform-table-remapping-toggle"
          checked={isEnabled}
          onChange={(event) =>
            handleChange({ [ENABLED_SETTING]: event.currentTarget.checked })
          }
        />
      </Flex>
      <Box maw="22.5rem">
        <Description>
          {t`The first time a transform runs, its target table is remapped to a new one in the schema you choose. While this is off, transforms with table remapping can't run in this database.`}
        </Description>
        {isEnabled && (
          <SchemaSelect
            databaseId={database.id}
            schema={schema}
            onChange={(schema) => handleChange({ [SCHEMA_SETTING]: schema })}
          />
        )}
        {error && <Error>{error}</Error>}
      </Box>
    </DatabaseInfoSection>
  );
}

type SchemaSelectProps = {
  databaseId: DatabaseId;
  schema: SchemaName | null;
  onChange: (schema: SchemaName | null) => void;
};

function SchemaSelect({ databaseId, schema, onChange }: SchemaSelectProps) {
  const {
    data = [],
    isFetching,
    error,
  } = useListSyncableDatabaseSchemasQuery(databaseId);
  const [searchValue, setSearchValue] = useState(schema ?? "");
  // also the saved and the typed schema, which may not exist yet
  const options = _.uniq([...data, schema ?? "", searchValue.trim()]).filter(
    (option) => option !== "",
  );

  return (
    <Select
      data={options}
      searchable
      searchValue={searchValue}
      rightSection={isFetching ? <Loader size="xs" /> : undefined}
      renderOption={({ option }) => (
        <SelectItem>
          {data.includes(option.value) ? (
            option.value
          ) : (
            <Text c="inherit" lh="inherit">
              {jt`Use ${(<strong key="name">{option.value}</strong>)}`}
            </Text>
          )}
        </SelectItem>
      )}
      label={t`Schema for the new tables`}
      placeholder={t`Pick or type a schema`}
      description={
        schema == null
          ? t`Transforms with table remapping can't run until you choose a schema.`
          : undefined
      }
      error={error ? getErrorMessage(error) : undefined}
      mt="md"
      value={schema}
      onChange={onChange}
      onSearchChange={setSearchValue}
    />
  );
}
