import React, { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import {
  FormModalProvider,
  FormCreateModalButton,
  FormEditModalButton,
} from '../../../src/components/forms/FormModalProvider';
import { DataTable } from '../../../src/components/tables/DataTable';
import { userFormFields, validateUser } from './userFormFields';
import { mockUsers, User } from '../../../examples/data/mockData';

type Row = Pick<User, 'id' | 'name' | 'email' | 'department' | 'status'>;

/**
 * Create and edit modals for a list of items. `FormCreateModalButton` opens an empty form, `FormEditModalButton` (or
 * `useFormModal().showEditModal(item)`) opens the form filled in with an item. Saving calls `onCreate` or `onUpdate`
 * (or `onSave` for both) with the form data and a callback that closes the modal.
 *
 * Instead of calling the callback, a handler may return a promise: when it resolves the modal closes, when it rejects
 * (e.g. a 409 from the API) the modal stays open with the entered values and Save is enabled again, so the user can
 * correct them and retry. Showing the error is up to the handler, e.g. through `validate` or its own state (see the
 * "Save Error" story). An `async` handler always returns a promise, so to keep the modal open it should throw rather
 * than return.
 *
 * Inside a `FormModalProvider`, `<DataTable showEditModalOnClickRow />` opens the edit modal when a row is clicked.
 * The default modal titles are the localized "Create" and "Edit".
 */
const meta = {
  title: 'Components/Forms/FormModalProvider',
  component: FormModalProvider,
  args: {
    formFields: userFormFields,
    createModalTitle: 'New user',
    editModalTitle: 'Edit user',
    loading: false,
    onCreate: fn(),
    onUpdate: fn(),
    children: null,
  },
  argTypes: {
    formFields: { control: false },
    createModalTitle: { control: 'text' },
    editModalTitle: { control: 'text' },
    width: { control: 'select', options: [undefined, 25, 50, 75, 100] },
    validate: { control: false },
    modalChildren: { control: false },
    children: { control: false },
    // Callbacks typed as any: without this Storybook offers an object control for them
    onSave: { control: false },
    onCreate: { control: false },
    onUpdate: { control: false },
    includeData: { control: 'object' },
  },
  render: function Render({ onCreate, onUpdate, ...args }) {
    const [users, setUsers] = useState<Row[]>(
      mockUsers.slice(0, 5).map(({ id, name, email, department, status }) => ({ id, name, email, department, status }))
    );
    return (
      <FormModalProvider
        {...args}
        onCreate={(data: Row, close: () => void) => {
          onCreate(data);
          setUsers([...users, { ...data, id: Math.max(...users.map(u => u.id)) + 1 }]);
          close();
        }}
        onUpdate={(data: Row, close: () => void) => {
          onUpdate(data);
          setUsers(users.map(user => (user.id === data.id ? { ...user, ...data } : user)));
          close();
        }}
      >
        <FormCreateModalButton variant="primary" className="mb-3">New user</FormCreateModalButton>
        <DataTable
          data={users}
          showEditModalOnClickRow
          showHeader={false}
          rowsPerPage={null}
          columns={[
            { name: 'Name', selector: 'name' },
            { name: 'Email', selector: 'email' },
            { name: 'Department', selector: 'department' },
            { name: 'Status', selector: 'status' },
            { name: '', selector: (user) => <FormEditModalButton state={user} />, className: 'text-end' },
          ]}
        />
      </FormModalProvider>
    );
  },
} satisfies Meta<typeof FormModalProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Save a user with an email without @ to see the error. */
export const WithValidation: Story = {
  args: { validate: validateUser },
};

export const DefaultTitles: Story = {
  args: { createModalTitle: undefined, editModalTitle: undefined },
};

/**
 * `onCreate` and `onUpdate` return a promise that rejects, like a 409 from the API, when the email is already used by
 * another user (try jane.smith@example.com). The modal stays open with the entered values and `validate` shows
 * the error; change the email and save again to close it.
 */
export const SaveError: Story = {
  render: function Render({ onCreate, onUpdate, ...args }) {
    const [users, setUsers] = useState<Row[]>(
      mockUsers.slice(0, 5).map(({ id, name, email, department, status }) => ({ id, name, email, department, status }))
    );
    // Emails the "server" rejected, so validate can show the error next to the field
    const [takenEmails, setTakenEmails] = useState<string[]>([]);
    const usersRef = useRef(users);
    usersRef.current = users;

    // Simulates an API call that rejects with a conflict for an email that another user already has
    const save = (data: Row) =>
      new Promise<void>((resolve, reject) => {
        setTimeout(() => {
          if (usersRef.current.some(user => user.email === data.email && user.id !== data.id)) {
            setTakenEmails(emails => [...emails, String(data.email)]);
            reject(new Error('409 Conflict: email already in use'));
          } else {
            resolve();
          }
        }, 500);
      });

    return (
      <FormModalProvider
        {...args}
        validate={(data: { email?: unknown }) => ({
          ...validateUser(data),
          ...(takenEmails.includes(String(data.email)) && { email: 'This email is already in use' }),
        })}
        onCreate={(data: Row) =>
          save(data).then(() => {
            onCreate?.(data);
            setUsers(users => [...users, { ...data, id: Math.max(...users.map(u => u.id)) + 1 }]);
          })
        }
        onUpdate={(data: Row) =>
          save(data).then(() => {
            onUpdate?.(data);
            setUsers(users => users.map(user => (user.id === data.id ? { ...user, ...data } : user)));
          })
        }
      >
        <FormCreateModalButton variant="primary" className="mb-3">New user</FormCreateModalButton>
        <DataTable
          data={users}
          showEditModalOnClickRow
          showHeader={false}
          rowsPerPage={null}
          columns={[
            { name: 'Name', selector: 'name' },
            { name: 'Email', selector: 'email' },
            { name: '', selector: (user) => <FormEditModalButton state={user} />, className: 'text-end' },
          ]}
        />
      </FormModalProvider>
    );
  },
};
