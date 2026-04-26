import { Button, Modal, Text } from "@mantine/core";
import { useContext } from "react";
import CategoriesContext from "../store/CategoriesContext";
import HistoryContext from "../store/HistoryContext";

type HistoryModalProps = {
  opened: boolean;
  setOpened: (state: boolean) => void;
  label: string;
  amount: number;
  dateCreated: string;
  id: string;
  type: string;
  category: string;
  isRecurring?: boolean;
  recurringGroupId?: string;
  recurringMonth?: number;
};

const HistoryModal = ({
  opened,
  setOpened,
  label,
  amount,
  dateCreated,
  type,
  id,
  category,
  isRecurring,
  recurringGroupId,
  recurringMonth,
}: HistoryModalProps) => {
  const { deleteHistoryElement, deleteRecurringGroup } = useContext(HistoryContext);
  const { subtractCategoryAmount, addCategory } = useContext(
    CategoriesContext
  );

  const handleDeleteSingle = () => {
    deleteHistoryElement(id);
    if (type === "Expenses Reset") {
      addCategory({
        label: "Uncategorized",
        amount: amount,
        id: crypto.randomUUID(),
      });
    } else if (type === "Budget Reset") {
      addCategory({
        label: "Budget",
        amount: amount,
        id: crypto.randomUUID(),
      });
    }
    subtractCategoryAmount(category, amount);
    setOpened(false);
  };

  const handleDeleteGroup = () => {
    if (!recurringGroupId) return;
    const deletedElements = deleteRecurringGroup(recurringGroupId);
    deletedElements.forEach((element) => {
      if (element.type === "Expenses Reset") {
        addCategory({
          label: "Uncategorized",
          amount: element.amount,
          id: crypto.randomUUID(),
        });
      } else if (element.type === "Budget Reset") {
        addCategory({
          label: "Budget",
          amount: element.amount,
          id: crypto.randomUUID(),
        });
      }
      subtractCategoryAmount(element.category, element.amount);
    });
    setOpened(false);
  };

  return (
    <Modal
      opened={opened}
      onClose={() => setOpened(false)}
      title="Transaction Details"
      styles={{
        title: {
          fontSize: 20,
        },
      }}
    >
      <Text>
        <span style={{ fontWeight: "bold" }}>Label:</span> {label}
      </Text>
      <Text>
        <span style={{ fontWeight: "bold" }}>Type:</span> {type}
      </Text>
      <Text>
        <span style={{ fontWeight: "bold" }}>Amount:</span> $
        {amount.toLocaleString()}
      </Text>
      <Text>
        <span style={{ fontWeight: "bold" }}>Category:</span> {category}
      </Text>
      <Text>
        <span style={{ fontWeight: "bold" }}>Date Created:</span> {dateCreated}
      </Text>
      <Text>
        <span style={{ fontWeight: "bold" }}>ID:</span> {id}
      </Text>
      {isRecurring && (
        <>
          <Text mt={10} size="lg" color="#4C6EF5" weight={600}>
            🔄 This is a Monthly Recurring Transaction
          </Text>
          <Text>
            <span style={{ fontWeight: "bold" }}>Instance:</span> Month {recurringMonth !== undefined ? recurringMonth + 1 : "?"} of 6
          </Text>
          <Text>
            <span style={{ fontWeight: "bold" }}>Group ID:</span> {recurringGroupId}
          </Text>
        </>
      )}
      <div
        style={{
          display: "flex",
          gap: "10px",
          alignItems: "center",
          marginTop: "30px",
          flexWrap: "wrap",
        }}
      >
        <Button
          onClick={() => {
            setOpened(false);
          }}
        >
          Exit
        </Button>
        {isRecurring && recurringGroupId && (
          <Button
            color="orange"
            onClick={handleDeleteGroup}
          >
            Delete All 6 Instances
          </Button>
        )}
        <Button
          color="red"
          onClick={handleDeleteSingle}
        >
          Delete This Item Only
        </Button>
      </div>
    </Modal>
  );
};

export default HistoryModal;
