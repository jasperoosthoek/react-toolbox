import React, { useState, useContext, ReactNode } from 'react';
import { useLocalization } from '../../localization/LocalizationContext';
import { FormProvider, FormFields, InitialState, OnSubmit, Validate } from './FormProvider';
import { FormModal, ModalTitle, Width } from './FormModal';
import { FormValue } from './FormFields';
import { ButtonProps, CreateButton, EditButton } from '../buttons/IconButtons';

// Add the IncludeData type from master version
export type IncludeData<T extends FormFields> = {
  [key in Exclude<string, keyof T>]: any;
}

export type ShowCreateModal = (show?: boolean) => void;
export type ShowEditModal<T, K> = (state: ({ [key in keyof T]: FormValue } & K) | null) => void;

type FormModalContextType<T, K> = {
  showCreateModal: ShowCreateModal;
  showEditModal: ShowEditModal<T, K>;
  hasProvider: boolean;
}

type T = any;
type K = any;
const defaultErrorState: FormModalContextType<T, K> = {
  showCreateModal: () => {
    console.error('The showCreateModal function should only be used in a child of the FormModalProvider component.');
  },
  showEditModal: (state: ({ [key in keyof T]: FormValue } & K) | null) => {
    console.error('The showEditModal function should only be used in a child of the FormModalProvider component.');
  },
  hasProvider: false,
};

export const FormModalContext = React.createContext(defaultErrorState);

export const useFormModal = () => useContext(FormModalContext);

export type FormCreateModalButton = ButtonProps;
export const FormCreateModalButton = ({ onClick, ...props }: ButtonProps) => {
  const context = useContext(FormModalContext);
  
  return (
    <CreateButton
      {...props}
      onClick={(e) => {
        // A onClick function was given to CreateButton
        if (onClick) onClick(e);
        
        // Check if we have a provider context
        if (!context || !context.hasProvider) {
          console.error('The showCreateModal function should only be used in a child of the FormModalProvider component.');
          return;
        }
        
        // CreateButton is inside a FormModalProvider which can handle showCreateModal
        context.showCreateModal();
      }}
    />
  )
}

export interface FormEditModalButtonProps<T, K> extends ButtonProps {
  state: { [key in keyof T]: FormValue } & K;
}

export const FormEditModalButton = ({ state, onClick, ...props }: FormEditModalButtonProps<T, K>) => {
  const context = useContext(FormModalContext);
  
  return (
    <EditButton
      {...props}
      onClick={(e) => {
        // A onClick function was given to EditButton
        if (onClick) onClick(e);
        
        // Check if we have a provider context
        if (!context || !context.hasProvider) {
          console.error('The showEditModal function should only be used in a child of the FormModalProvider component.');
          return;
        }
        
        // EditButton is inside a FormModalProvider which can handle showEditModal
        context.showEditModal(state);
      }}
    />
  )
}

export type FormModalProviderProps<
  T extends FormFields,
  K extends IncludeData<T>
> = {
  formFields: T;
  initialState?: InitialState<T> | K;
  includeData?: K;
  onSave?: any;
  onCreate?: any;
  onUpdate?: any;
  validate?: Validate;
  createModalTitle?: ModalTitle;
  editModalTitle?: ModalTitle;
  loading?: boolean;
  dialogClassName?: string;
  width?: Width;
  modalChildren?: ReactNode;
  children: ReactNode;
}

export const FormModalProvider: React.FC<FormModalProviderProps<T, K>> = ({
  createModalTitle,
  editModalTitle,
  formFields,
  initialState,
  includeData,
  validate,
  loading = false,
  onCreate,
  onUpdate,
  onSave,
  dialogClassName,
  width,
  modalChildren,
  children,
}) => {
  const [createModalActive, setCreateModalActive] = useState(false);
  const [editModalState, setEditModalState] = useState<({ [key in keyof T]: FormValue } & K) | null>(null);
  const { strings } = useLocalization();
  
  // Provide default values
  const safeIncludeData = (includeData || {}) as K;

  // Runs onCreate/onUpdate/onSave. The handler either calls the callback it receives
  // (closes the modal and clears loading) or returns a promise: resolved closes the modal
  // and clears loading; rejected only clears loading, so the modal stays open with the
  // entered values and the caller shows the error (e.g. via validate or its own state).
  const runSubmitHandler = (
    submitHandler: any,
    state: { [key in keyof T]: FormValue },
    closeModal: () => void,
    callback?: () => void,
  ) => {
    if (!submitHandler) {
      // No handler provided, just close modal
      closeModal();
      if (callback) callback();
      return;
    }

    // Guard against the handler both calling the callback and returning a promise
    // (e.g. an async function that calls the callback)
    let settled = false;
    const onSuccess = () => {
      if (settled) return;
      settled = true;
      closeModal();
      if (callback) callback();
    };
    const onFailure = () => {
      if (settled) return;
      settled = true;
      if (callback) callback();
    };

    // Merge form state with includeData
    const result = submitHandler(
      {
        ...state,
        ...safeIncludeData,
      } as { [key in keyof T]: FormValue } & K,
      onSuccess
    );

    if (result && typeof result.then === 'function') {
      result.then(onSuccess, onFailure);
    }
  };

  const handleCreateSubmit: OnSubmit<T> = (state, callback) =>
    // Priority: onCreate > onSave fallback
    runSubmitHandler(onCreate || onSave, state, () => setCreateModalActive(false), callback);

  const handleEditSubmit: OnSubmit<T> = (state, callback) =>
    // Priority: onUpdate > onSave fallback
    runSubmitHandler(onUpdate || onSave, state, () => setEditModalState(null), callback);

  // Convert entity state to form initial state
  const getFormInitialState = (entityState: ({ [key in keyof T]: FormValue } & K) | null): InitialState<T> => {
    if (!entityState) {
      return initialState as InitialState<T>;
    }
    return entityState as unknown as InitialState<T>;
  };

  return (
    <FormModalContext.Provider
      value={{
        showCreateModal: (show?: boolean) =>
          setCreateModalActive(typeof show === 'undefined' ? true : show),
        showEditModal: (state: ({ [key in keyof T]: FormValue } & K) | null) => setEditModalState(state),
        hasProvider: true,
      }}
    >
      {children}
      
      {createModalActive && (onCreate || onSave) && (
        <FormProvider
          formFields={formFields}
          initialState={(initialState || {}) as InitialState<T>}
          onSubmit={handleCreateSubmit}
          validate={validate}
          loading={loading}
          resetTrigger={createModalActive}
        >
          <FormModal
            show={createModalActive}
            modalTitle={createModalTitle || (strings.getString('modal_create') ?? undefined)}
            onHide={() => setCreateModalActive(false)}
            dialogClassName={dialogClassName}
            width={width}
          >
            {modalChildren}
          </FormModal>
        </FormProvider>
      )}
      
      {editModalState && (onUpdate || onSave) && (
        <FormProvider
          formFields={formFields}
          initialState={getFormInitialState(editModalState)}
          onSubmit={handleEditSubmit}
          validate={validate}
          loading={loading}
          resetTrigger={editModalState}
        >
          <FormModal
            show={!!editModalState}
            modalTitle={editModalTitle || (strings.getString('modal_edit') ?? undefined)}
            onHide={() => setEditModalState(null)}
            dialogClassName={dialogClassName}
            width={width}
          >
            {modalChildren}
          </FormModal>
        </FormProvider>
      )}
    </FormModalContext.Provider>
  );
};
