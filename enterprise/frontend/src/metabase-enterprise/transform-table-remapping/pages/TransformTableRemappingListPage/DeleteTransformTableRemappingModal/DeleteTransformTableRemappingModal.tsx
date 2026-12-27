import { t } from "ttag";

import {
  Form,
  FormErrorMessage,
  FormProvider,
  FormSubmitButton,
} from "metabase/forms";
import { Button, FocusTrap, Modal, Text } from "metabase/ui";
import { useDeleteTransformTableRemappingMutation } from "metabase-enterprise/api";
import type { TransformTableRemapping } from "metabase-types/api";

import { getTableLabel } from "../utils";

type DeleteTransformTableRemappingModalProps = {
  remapping: TransformTableRemapping;
  onClose: () => void;
};

export function DeleteTransformTableRemappingModal({
  remapping,
  onClose,
}: DeleteTransformTableRemappingModalProps) {
  const [deleteTransformTableRemapping] =
    useDeleteTransformTableRemappingMutation();
  const originalTable = getTableLabel(
    remapping.from_schema,
    remapping.from_table_name,
  );
  const replacementTable = getTableLabel(
    remapping.to_schema,
    remapping.to_table_name,
  );

  const handleSubmit = async () => {
    await deleteTransformTableRemapping(remapping.id).unwrap();
    onClose();
  };

  return (
    <Modal title={t`Delete this table remapping?`} opened onClose={onClose}>
      <FocusTrap.InitialFocus />
      <FormProvider initialValues={{}} onSubmit={handleSubmit}>
        <Form>
          <Text>
            {t`Without it, queries read ${originalTable}. This doesn’t delete ${replacementTable}.`}
          </Text>
          <Modal.Footer>
            <FormErrorMessage flex={1} />
            <Button onClick={onClose}>{t`Cancel`}</Button>
            <FormSubmitButton
              label={t`Delete remapping`}
              variant="filled"
              color="negative"
            />
          </Modal.Footer>
        </Form>
      </FormProvider>
    </Modal>
  );
}
