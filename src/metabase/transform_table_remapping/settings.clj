(ns metabase.transform-table-remapping.settings
  "Settings of table remapping: the global switch, and where the replacement tables of each database go."
  (:require
   [metabase.settings.core :refer [defsetting]]
   [metabase.util.i18n :refer [deferred-tru]]))

(set! *warn-on-reflection* true)

(defsetting transform-table-remapping-enabled
  (deferred-tru "Whether transforms write to a replacement table instead of their target table. While this is on, everyone''s queries that read a target table read its replacement, if it has one. A transform can then run only if its target database has both `database-transform-table-remapping-enabled` and `database-transform-table-remapping-schema` set. Turning this off doesn''t delete the replacement tables. In worktrees, table remapping is always on.")
  :type       :boolean
  :default    false
  :feature    :transform-table-remapping
  :visibility :admin-write-authed-read
  :export?    false
  :audit      :getter)

(defsetting database-transform-table-remapping-enabled
  (deferred-tru "Whether transforms can write to replacement tables in this database. The tables are in the schema `database-transform-table-remapping-schema`.")
  :type           :boolean
  :default        false
  :feature        :transform-table-remapping
  :driver-feature :schemas
  :visibility     :authenticated
  :export?        false
  :database-local :only)

(defsetting database-transform-table-remapping-schema
  (deferred-tru "The schema of the replacement tables in this database. Changing it does not affect existing table remappings.")
  :type           :string
  :encryption     :no
  :feature        :transform-table-remapping
  :driver-feature :schemas
  :visibility     :authenticated
  :export?        false
  :database-local :only)
