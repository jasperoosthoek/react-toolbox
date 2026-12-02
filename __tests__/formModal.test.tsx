import React from 'react';
import { LocalizationProvider } from '../src/localization/LocalizationContext';

// Core Form Components
import { FormProvider } from '../src/components/forms/FormProvider';
import { FormModal, FormFieldsRenderer } from '../src/components/forms/FormModal';
import { useFormField } from '../src/components/forms/FormField';

// Import FormModalProvider components
import {
  FormModalProvider,
  FormCreateModalButton,
  FormEditModalButton,
  useFormModal
} from '../src/components/forms/FormModalProvider';

// Import test utilities
import {
  TestWrapper,
  FormTestWrapper,
  renderWithLocalization,
  MOCK_MODAL_DATA,
  renderHelpers,
  render,
  fireEvent,
  waitFor,
} from './utils';
import { act } from '@testing-library/react';

describe('Form Modal Tests', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('FormModalProvider Component', () => {
    describe('Basic Functionality', () => {
      it('should render FormModalProvider without crashing', () => {
        const mockOnCreate = jest.fn();

        renderHelpers.expectNoRenderError(() => {
          renderWithLocalization(
            <FormModalProvider
              formFields={MOCK_MODAL_DATA.formFields}
              initialState={MOCK_MODAL_DATA.initialState}
              onCreate={mockOnCreate}
            >
              <div>Test Content</div>
            </FormModalProvider>
          );
        });
      });

      it('should provide form modal context', () => {
        const mockOnCreate = jest.fn();

        const TestComponent = () => {
          const { hasProvider, showCreateModal } = useFormModal();
          return (
            <div>
              <span data-testid="has-provider">{hasProvider.toString()}</span>
              <button onClick={() => showCreateModal()} data-testid="show-create">
                Show Create Modal
              </button>
            </div>
          );
        };

        const { getByTestId } = renderWithLocalization(
          <FormModalProvider
            formFields={MOCK_MODAL_DATA.formFields}
            initialState={MOCK_MODAL_DATA.initialState}
            onCreate={mockOnCreate}
          >
            <TestComponent />
          </FormModalProvider>
        );

        expect(getByTestId('has-provider')).toHaveTextContent('true');
      });

      it('should handle create modal button', () => {
        const mockOnCreate = jest.fn();

        const { getByRole } = renderWithLocalization(
          <FormModalProvider
            formFields={MOCK_MODAL_DATA.formFields}
            initialState={MOCK_MODAL_DATA.initialState}
            onCreate={mockOnCreate}
          >
            <FormCreateModalButton>Create</FormCreateModalButton>
          </FormModalProvider>
        );

        const button = getByRole('button');
        expect(button).toBeInTheDocument();

        renderHelpers.expectNoRenderError(() => {
          fireEvent.click(button);
        });
      });

      it('should handle edit modal button', () => {
        const mockOnUpdate = jest.fn();

        const { getByRole } = renderWithLocalization(
          <FormModalProvider
            formFields={MOCK_MODAL_DATA.formFields}
            initialState={MOCK_MODAL_DATA.initialState}
            onUpdate={mockOnUpdate}
          >
            <FormEditModalButton state={MOCK_MODAL_DATA.editStates.user1}>Edit</FormEditModalButton>
          </FormModalProvider>
        );

        const button = getByRole('button');
        expect(button).toBeInTheDocument();

        renderHelpers.expectNoRenderError(() => {
          fireEvent.click(button);
        });
      });

      it('should handle modal with onSave fallback', () => {
        const mockOnSave = jest.fn();

        const { getByRole } = renderWithLocalization(
          <FormModalProvider
            formFields={MOCK_MODAL_DATA.formFields}
            initialState={MOCK_MODAL_DATA.initialState}
            onSave={mockOnSave}
          >
            <FormCreateModalButton>Create</FormCreateModalButton>
          </FormModalProvider>
        );

        const button = getByRole('button');
        renderHelpers.expectNoRenderError(() => {
          fireEvent.click(button);
        });
      });

      it('should handle custom modal titles', () => {
        const mockOnCreate = jest.fn();

        renderHelpers.expectNoRenderError(() => {
          renderWithLocalization(
            <FormModalProvider
              formFields={MOCK_MODAL_DATA.formFields}
              initialState={MOCK_MODAL_DATA.initialState}
              onCreate={mockOnCreate}
              createModalTitle="Create New Item"
              editModalTitle="Edit Item"
            >
              <FormCreateModalButton>Create</FormCreateModalButton>
            </FormModalProvider>
          );
        });
      });

      it('should handle loading state', () => {
        const mockOnCreate = jest.fn();

        renderHelpers.expectNoRenderError(() => {
          renderWithLocalization(
            <FormModalProvider
              formFields={MOCK_MODAL_DATA.formFields}
              initialState={MOCK_MODAL_DATA.initialState}
              onCreate={mockOnCreate}
              loading={true}
            >
              <div>Test Content</div>
            </FormModalProvider>
          );
        });
      });
    });
  });

  describe('FormModal Component', () => {
    const mockOnHide = jest.fn();

    afterEach(() => {
      jest.clearAllMocks();
    });

    describe('Basic FormModal Rendering', () => {
      it('should render FormModal without crashing', () => {
        expect(() => {
          render(
            <FormTestWrapper>
              <FormModal show={true} onHide={mockOnHide} modalTitle="Test Modal" />
            </FormTestWrapper>
          );
        }).not.toThrow();
      });

      it('should render FormModal with title', () => {
        const { getByText } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle="Test Modal Title" />
          </FormTestWrapper>
        );

        expect(getByText('Test Modal Title')).toBeInTheDocument();
      });

      it('should render FormModal with React element title', () => {
        const customTitle = <h3 data-testid="custom-title">Custom Title</h3>;
        const { getByTestId } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle={customTitle} />
          </FormTestWrapper>
        );

        expect(getByTestId('custom-title')).toBeInTheDocument();
      });

      it('should not render when show is false', () => {
        const { queryByText } = render(
          <FormTestWrapper>
            <FormModal show={false} onHide={mockOnHide} modalTitle="Hidden Modal" />
          </FormTestWrapper>
        );

        expect(queryByText('Hidden Modal')).not.toBeInTheDocument();
      });
    });

    describe('FormModal Buttons', () => {
      it('should render save button with default text', () => {
        const { getByText } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle="Test" />
          </FormTestWrapper>
        );

        expect(getByText('Save')).toBeInTheDocument();
      });

      it('should render save button with custom text', () => {
        const { getByText } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle="Test" submitText="Submit Form" />
          </FormTestWrapper>
        );

        expect(getByText('Submit Form')).toBeInTheDocument();
      });

      it('should render cancel button with default text', () => {
        const { container } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle="Test" />
          </FormTestWrapper>
        );

        const closeButton = container.querySelector('.modal-footer .btn-secondary');
        expect(closeButton).toBeInTheDocument();
        expect(closeButton).toHaveTextContent('Close');
      });

      it('should call onHide when cancel is clicked', () => {
        const { container } = render(
          <FormTestWrapper>
            <FormModal show={true} onHide={mockOnHide} modalTitle="Test" />
          </FormTestWrapper>
        );

        const closeButton = container.querySelector('.modal-footer .btn-secondary');
        if (closeButton) fireEvent.click(closeButton);
        expect(mockOnHide).toHaveBeenCalled();
      });
    });

    describe('FormModal Width', () => {
      it('should handle width prop', () => {
        expect(() => {
          render(
            <FormTestWrapper>
              <FormModal show={true} onHide={mockOnHide} modalTitle="Test" width={75} />
            </FormTestWrapper>
          );
        }).not.toThrow();
      });
    });
  });

  describe('FormFieldsRenderer Component', () => {
    const RendererTestWrapper = ({ children, formFields = {} }: {
      children: React.ReactNode;
      formFields?: any;
    }) => {
      const defaultFormFields = {
        'name': { initialValue: '', required: true, type: 'string', label: 'Name' },
        'email': { initialValue: '', required: false, type: 'string', label: 'Email' },
        'age': { initialValue: 0, required: false, type: 'number', label: 'Age' },
        'active': { initialValue: false, required: false, type: 'boolean', label: 'Active' },
        'category': {
          initialValue: '',
          required: false,
          type: 'select',
          label: 'Category',
          options: [
            { value: 'option1', label: 'Option 1' },
            { value: 'option2', label: 'Option 2' }
          ]
        }
      };

      return (
        <LocalizationProvider>
          <FormProvider
            formFields={Object.keys(formFields).length ? formFields : defaultFormFields}
            onSubmit={jest.fn()}
          >
            {children}
          </FormProvider>
        </LocalizationProvider>
      );
    };

    describe('FormFieldsRenderer Basic Functionality', () => {
      it('should render FormFieldsRenderer without crashing', () => {
        expect(() => {
          render(
            <RendererTestWrapper>
              <FormFieldsRenderer />
            </RendererTestWrapper>
          );
        }).not.toThrow();
      });

      it('should render all form fields', () => {
        const { getByText } = render(
          <RendererTestWrapper>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(getByText('Name')).toBeInTheDocument();
        expect(getByText('Email')).toBeInTheDocument();
        expect(getByText('Age')).toBeInTheDocument();
        expect(getByText('Active')).toBeInTheDocument();
        expect(getByText('Category')).toBeInTheDocument();
      });

      it('should handle custom components', () => {
        const CustomComponent = ({ name }: { name: string }) => (
          <div data-testid={`custom-${name}`}>Custom {name}</div>
        );

        const formFields = {
          'custom-field': {
            initialValue: '',
            required: false,
            type: 'string',
            label: 'Custom Field',
            component: CustomComponent
          }
        };

        const { getByTestId } = render(
          <RendererTestWrapper formFields={formFields}>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(getByTestId('custom-custom-field')).toBeInTheDocument();
      });

      it('passes only {name, label, placeholder, required, ...formProps} to custom components', () => {
        const receivedProps = jest.fn();
        const SpyComponent = (props: any) => {
          receivedProps(props);
          return null;
        };

        const formFields = {
          'spy-field': {
            initialValue: 'some-value',
            required: true,
            label: 'Spy Field',
            placeholder: 'Type here',
            component: SpyComponent,
            formProps: { customExtra: 'thing' },
          },
        };

        render(
          <RendererTestWrapper formFields={formFields}>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(receivedProps).toHaveBeenCalledTimes(1);
        const props = receivedProps.mock.calls[0][0];

        // Whitelist — these are the documented props the renderer guarantees.
        expect(props).toMatchObject({
          name: 'spy-field',
          label: 'Spy Field',
          placeholder: 'Type here',
          required: true,
          customExtra: 'thing',
        });

        // Blacklist — legacy fields removed from FormComponentProps must not
        // appear at runtime. If the renderer ever starts passing them again
        // this test will fail, alerting us to the type/runtime drift.
        expect(props).not.toHaveProperty('value');
        expect(props).not.toHaveProperty('onChange');
        expect(props).not.toHaveProperty('state');
        expect(props).not.toHaveProperty('setState');
        expect(props).not.toHaveProperty('initialValue');
        expect(props).not.toHaveProperty('initialState');
        expect(props).not.toHaveProperty('submitAttempted');
        expect(props).not.toHaveProperty('isInvalid');
        expect(props).not.toHaveProperty('modified');
        expect(props).not.toHaveProperty('keyName');
      });

      it('custom components can read value and trigger onChange via useFormField', () => {
        const HookedComponent = ({ name }: { name: string }) => {
          const { value, onChange } = useFormField({ name });
          return (
            <input
              data-testid={`hooked-${name}`}
              value={value as string}
              onChange={(e) => onChange(e.target.value)}
            />
          );
        };

        const formFields = {
          'hooked-field': {
            initialValue: 'hello',
            label: 'Hooked Field',
            component: HookedComponent,
          },
        };

        const { getByTestId } = render(
          <RendererTestWrapper formFields={formFields}>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        const input = getByTestId('hooked-hooked-field') as HTMLInputElement;
        expect(input.value).toBe('hello');

        fireEvent.change(input, { target: { value: 'world' } });
        expect(input.value).toBe('world');
      });

      it('should handle select fields with options', () => {
        const formFields = {
          'select-field': {
            initialValue: '',
            required: false,
            type: 'select',
            label: 'Select Field',
            options: [
              { value: 'opt1', label: 'Option 1' },
              { value: 'opt2', label: 'Option 2' }
            ]
          }
        };

        const { getByText } = render(
          <RendererTestWrapper formFields={formFields}>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(getByText('Select Field')).toBeInTheDocument();
      });

      it('should handle checkbox/boolean fields', () => {
        const formFields = {
          'checkbox-field': {
            initialValue: false,
            required: false,
            type: 'checkbox',
            label: 'Checkbox Field'
          },
          'boolean-field': {
            initialValue: true,
            required: false,
            type: 'boolean',
            label: 'Boolean Field'
          }
        };

        const { getByText } = render(
          <RendererTestWrapper formFields={formFields}>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(getByText('Checkbox Field')).toBeInTheDocument();
        expect(getByText('Boolean Field')).toBeInTheDocument();
      });
    });

    describe('FormFieldsRenderer with keys prop', () => {
      it('should render only specified fields when keys is provided', () => {
        const { getByText, queryByText } = render(
          <RendererTestWrapper>
            <FormFieldsRenderer keys={['name', 'email']} />
          </RendererTestWrapper>
        );

        expect(getByText('Name')).toBeInTheDocument();
        expect(getByText('Email')).toBeInTheDocument();
        expect(queryByText('Age')).not.toBeInTheDocument();
        expect(queryByText('Active')).not.toBeInTheDocument();
        expect(queryByText('Category')).not.toBeInTheDocument();
      });

      it('should render fields in the order specified by keys', () => {
        const { container } = render(
          <RendererTestWrapper>
            <FormFieldsRenderer keys={['email', 'name']} />
          </RendererTestWrapper>
        );

        const labels = Array.from(container.querySelectorAll('label')).map(l => l.textContent?.replace('*', ''));
        expect(labels).toEqual(['Email', 'Name']);
      });

      it('should ignore keys that do not exist in formFields', () => {
        const { getByText, queryByText } = render(
          <RendererTestWrapper>
            <FormFieldsRenderer keys={['name', 'nonexistent', 'email']} />
          </RendererTestWrapper>
        );

        expect(getByText('Name')).toBeInTheDocument();
        expect(getByText('Email')).toBeInTheDocument();
        expect(queryByText('nonexistent')).not.toBeInTheDocument();
      });

      it('should render all fields when keys is not provided', () => {
        const { getByText } = render(
          <RendererTestWrapper>
            <FormFieldsRenderer />
          </RendererTestWrapper>
        );

        expect(getByText('Name')).toBeInTheDocument();
        expect(getByText('Email')).toBeInTheDocument();
        expect(getByText('Age')).toBeInTheDocument();
        expect(getByText('Active')).toBeInTheDocument();
        expect(getByText('Category')).toBeInTheDocument();
      });
    });
  });

  describe('FormModalProvider Extended Tests', () => {
    const extendedMockFormFields = {
      name: {
        initialValue: '',
        label: 'Name',
        required: true,
        type: 'string' as const,
      },
      email: {
        initialValue: '',
        label: 'Email',
        required: false,
        type: 'string' as const,
      },
    };

    it('should handle create modal activation with boolean parameter', () => {
      const mockOnCreate = jest.fn();

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <div>
            <button onClick={() => showCreateModal(true)} data-testid="open-true">
              Open True
            </button>
            <button onClick={() => showCreateModal(false)} data-testid="open-false">
              Open False
            </button>
            <button onClick={() => showCreateModal()} data-testid="open-default">
              Open Default
            </button>
          </div>
        );
      };

      const { getByTestId, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={extendedMockFormFields}
            onCreate={mockOnCreate}
            createModalTitle="Boolean Parameter Test"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-true'));
      expect(queryByText('Boolean Parameter Test')).toBeInTheDocument();

      fireEvent.click(getByTestId('open-false'));
      expect(queryByText('Boolean Parameter Test')).not.toBeInTheDocument();

      fireEvent.click(getByTestId('open-default'));
      expect(queryByText('Boolean Parameter Test')).toBeInTheDocument();
    });

    it('should handle edit modal with different state objects', () => {
      const mockOnUpdate = jest.fn();
      const state1 = { name: 'User 1', email: 'user1@test.com' };
      const state2 = { name: 'User 2', email: 'user2@test.com' };

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <div>
            <button onClick={() => showEditModal(state1)} data-testid="edit-1">
              Edit User 1
            </button>
            <button onClick={() => showEditModal(state2)} data-testid="edit-2">
              Edit User 2
            </button>
            <button onClick={() => showEditModal(null)} data-testid="close-edit">
              Close Edit
            </button>
          </div>
        );
      };

      const { getByTestId, getByLabelText, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={extendedMockFormFields}
            onUpdate={mockOnUpdate}
            editModalTitle="Multi-State Test"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('edit-1'));
      expect(queryByText('Multi-State Test')).toBeInTheDocument();

      const nameInput = getByLabelText(/Name/) as HTMLInputElement;
      expect(nameInput.value).toBe('User 1');

      fireEvent.click(getByTestId('edit-2'));
      expect(nameInput.value).toBe('User 2');

      fireEvent.click(getByTestId('close-edit'));
      expect(queryByText('Multi-State Test')).not.toBeInTheDocument();
    });
  });

  describe('FormModalProvider Submit Handlers', () => {
    const submitFormFields = {
      name: {
        initialValue: '',
        label: 'Name',
        required: false,
        type: 'string' as const,
      },
    };

    it('should call onCreate with merged includeData on create submit', async () => {
      const mockOnCreate = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open-create">
            Create
          </button>
        );
      };

      const { getByTestId, getByText, getByLabelText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            initialState={{ name: '' }}
            onCreate={mockOnCreate}
            includeData={{ orgId: 42 }}
            createModalTitle="Create Item"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-create'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'New Item' } });
      fireEvent.click(getByText('Save'));

      expect(mockOnCreate).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'New Item', orgId: 42 }),
        expect.any(Function)
      );
    });

    it('should fall back to onSave when onCreate is not provided', () => {
      const mockOnSave = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open-create">
            Create
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            initialState={{ name: '' }}
            onSave={mockOnSave}
            createModalTitle="Create Item"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-create'));
      fireEvent.click(getByText('Save'));

      expect(mockOnSave).toHaveBeenCalled();
    });

    it('should call onUpdate with merged includeData on edit submit', () => {
      const mockOnUpdate = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <button
            onClick={() => showEditModal({ name: 'Existing' })}
            data-testid="open-edit"
          >
            Edit
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            onUpdate={mockOnUpdate}
            includeData={{ orgId: 42 }}
            editModalTitle="Edit Item"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-edit'));
      fireEvent.click(getByText('Save'));

      expect(mockOnUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Existing', orgId: 42 }),
        expect.any(Function)
      );
    });

    it('should fall back to onSave when onUpdate is not provided for edit', () => {
      const mockOnSave = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <button
            onClick={() => showEditModal({ name: 'Existing' })}
            data-testid="open-edit"
          >
            Edit
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            onSave={mockOnSave}
            editModalTitle="Edit Item"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-edit'));
      fireEvent.click(getByText('Save'));

      expect(mockOnSave).toHaveBeenCalled();
    });

    it('should close create modal when no handler provided', () => {
      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open-create">
            Create
          </button>
        );
      };

      // No onCreate, onUpdate, or onSave → modal shouldn't even render
      const { getByTestId, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            createModalTitle="No Handler"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-create'));
      // Without onCreate or onSave, the create modal won't render
      expect(queryByText('No Handler')).not.toBeInTheDocument();
    });

    it('should close edit modal when no handler provided', () => {
      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <button
            onClick={() => showEditModal({ name: 'Existing' })}
            data-testid="open-edit"
          >
            Edit
          </button>
        );
      };

      const { getByTestId, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            editModalTitle="No Handler"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-edit'));
      expect(queryByText('No Handler')).not.toBeInTheDocument();
    });

    it('should close create modal after successful submission', () => {
      const mockOnCreate = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open-create">
            Create
          </button>
        );
      };

      const { getByTestId, getByText, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            initialState={{ name: '' }}
            onCreate={mockOnCreate}
            createModalTitle="Will Close"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-create'));
      expect(queryByText('Will Close')).toBeInTheDocument();

      fireEvent.click(getByText('Save'));
      expect(queryByText('Will Close')).not.toBeInTheDocument();
    });

    it('should close edit modal after successful submission', () => {
      const mockOnUpdate = jest.fn((data, callback) => callback());

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <button
            onClick={() => showEditModal({ name: 'Test' })}
            data-testid="open-edit"
          >
            Edit
          </button>
        );
      };

      const { getByTestId, getByText, queryByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            onUpdate={mockOnUpdate}
            editModalTitle="Will Close"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open-edit'));
      expect(queryByText('Will Close')).toBeInTheDocument();

      fireEvent.click(getByText('Save'));
      expect(queryByText('Will Close')).not.toBeInTheDocument();
    });
  });

  describe('FormModalProvider promise-returning handlers', () => {
    const promiseFormFields = {
      name: {
        initialValue: '',
        label: 'Name',
        required: false,
        type: 'string' as const,
      },
    };

    // A promise that the test resolves or rejects by hand
    const deferred = () => {
      let resolve!: (value?: unknown) => void;
      let reject!: (reason?: unknown) => void;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    };

    const OpenButtons = () => {
      const { showCreateModal, showEditModal } = useFormModal();
      return (
        <>
          <button onClick={() => showCreateModal()} data-testid="open-create">Create</button>
          <button onClick={() => showEditModal({ name: 'Existing' })} data-testid="open-edit">Edit</button>
        </>
      );
    };

    const renderProvider = (props: Record<string, any>) =>
      render(
        <TestWrapper>
          <FormModalProvider
            formFields={promiseFormFields}
            initialState={{ name: '' }}
            createModalTitle="Create Item"
            editModalTitle="Edit Item"
            {...props}
          >
            <OpenButtons />
          </FormModalProvider>
        </TestWrapper>
      );

    const isLoading = () => document.querySelector('.modal-footer [data-testid="spinner"]') !== null;
    const footerButton = (text: string) =>
      Array.from(document.querySelectorAll('.modal-footer button')).find(b => b.textContent === text) as HTMLButtonElement;

    it('closes the create modal when onCreate resolves', async () => {
      const save = deferred();
      const onCreate = jest.fn(() => save.promise);
      const { getByTestId, getByText, getByLabelText, queryByText } = renderProvider({ onCreate });

      fireEvent.click(getByTestId('open-create'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'New Item' } });
      fireEvent.click(getByText('Save'));

      // Pending: modal open, Save and Close disabled, spinner shown
      expect(onCreate).toHaveBeenCalledWith(expect.objectContaining({ name: 'New Item' }), expect.any(Function));
      expect(getByText('Save')).toBeDisabled();
      expect(footerButton('Close')).toBeDisabled();
      expect(isLoading()).toBe(true);

      await act(async () => { save.resolve(); });

      await waitFor(() => expect(queryByText('Create Item')).not.toBeInTheDocument());
    });

    it('keeps the create modal open with its values and re-enables Save when onCreate rejects', async () => {
      const firstSave = deferred();
      const onCreate = jest.fn()
        .mockImplementationOnce(() => firstSave.promise)
        .mockImplementationOnce(() => Promise.resolve());
      const { getByTestId, getByText, getByLabelText, queryByText } = renderProvider({ onCreate });

      fireEvent.click(getByTestId('open-create'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'Duplicate' } });
      fireEvent.click(getByText('Save'));
      expect(getByText('Save')).toBeDisabled();

      await act(async () => { firstSave.reject(new Error('409 Conflict')); });

      await waitFor(() => expect(getByText('Save')).not.toBeDisabled());
      expect(queryByText('Create Item')).toBeInTheDocument();
      expect(footerButton('Close')).not.toBeDisabled();
      expect(isLoading()).toBe(false);
      expect(getByLabelText(/Name/)).toHaveValue('Duplicate');

      // The user can retry; a successful retry closes the modal
      fireEvent.click(getByText('Save'));
      expect(onCreate).toHaveBeenCalledTimes(2);
      await waitFor(() => expect(queryByText('Create Item')).not.toBeInTheDocument());
    });

    it('closes the edit modal when onUpdate resolves', async () => {
      const onUpdate = jest.fn(() => Promise.resolve());
      const { getByTestId, getByText, queryByText } = renderProvider({ onUpdate });

      fireEvent.click(getByTestId('open-edit'));
      fireEvent.click(getByText('Save'));

      await waitFor(() => expect(queryByText('Edit Item')).not.toBeInTheDocument());
      expect(onUpdate).toHaveBeenCalledWith(expect.objectContaining({ name: 'Existing' }), expect.any(Function));
    });

    it('keeps the edit modal open and re-enables Save when onSave rejects', async () => {
      const onSave = jest.fn(() => Promise.reject(new Error('409 Conflict')));
      const { getByTestId, getByText, getByLabelText, queryByText } = renderProvider({ onSave });

      fireEvent.click(getByTestId('open-edit'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'Changed' } });
      fireEvent.click(getByText('Save'));

      await waitFor(() => expect(getByText('Save')).not.toBeDisabled());
      expect(queryByText('Edit Item')).toBeInTheDocument();
      expect(getByLabelText(/Name/)).toHaveValue('Changed');
      expect(isLoading()).toBe(false);
    });

    it('lets the caller show the error, e.g. through validate', async () => {
      const Wrapper = () => {
        const [conflict, setConflict] = React.useState<string | null>(null);
        return (
          <FormModalProvider
            formFields={promiseFormFields}
            initialState={{ name: '' }}
            createModalTitle="Create Item"
            validate={({ name }) => ({ name: conflict && name === conflict ? 'Name already exists' : undefined })}
            onCreate={(data: { name: string }) =>
              Promise.reject(new Error('409')).catch((error) => {
                setConflict(data.name);
                throw error;
              })
            }
          >
            <OpenButtons />
          </FormModalProvider>
        );
      };
      const { getByTestId, getByText, getByLabelText, findByText, queryByText } = render(
        <TestWrapper><Wrapper /></TestWrapper>
      );

      fireEvent.click(getByTestId('open-create'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'Taken' } });
      fireEvent.click(getByText('Save'));

      expect(await findByText('Name already exists')).toBeInTheDocument();
      expect(queryByText('Create Item')).toBeInTheDocument();
      expect(getByText('Save')).not.toBeDisabled();
    });

    it('retries after a rejection: the user changes a value and the second Save closes the modal', async () => {
      const onCreate = jest.fn()
        .mockImplementationOnce(() => Promise.reject(new Error('409 slug taken')))
        .mockImplementationOnce(() => Promise.resolve());
      const { getByTestId, getByText, getByLabelText, queryByText } = renderProvider({ onCreate });

      fireEvent.click(getByTestId('open-create'));
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'taken-slug' } });
      fireEvent.click(getByText('Save'));

      await waitFor(() => expect(getByText('Save')).not.toBeDisabled());
      expect(queryByText('Create Item')).toBeInTheDocument();

      fireEvent.change(getByLabelText(/Name/), { target: { value: 'free-slug' } });
      fireEvent.click(getByText('Save'));

      await waitFor(() => expect(queryByText('Create Item')).not.toBeInTheDocument());
      expect(onCreate).toHaveBeenCalledTimes(2);
      expect(onCreate).toHaveBeenNthCalledWith(1, expect.objectContaining({ name: 'taken-slug' }), expect.any(Function));
      expect(onCreate).toHaveBeenNthCalledWith(2, expect.objectContaining({ name: 'free-slug' }), expect.any(Function));
    });

    it('keeps the edited values in the edit modal after onUpdate rejects, and passes includeData', async () => {
      const onUpdate = jest.fn()
        .mockImplementationOnce(() => Promise.reject(new Error('409 Conflict')))
        .mockImplementationOnce(() => Promise.resolve());
      const { getByTestId, getByText, getByLabelText, queryByText } = renderProvider({
        onUpdate,
        includeData: { orgId: 42 },
      });

      fireEvent.click(getByTestId('open-edit'));
      expect(getByLabelText(/Name/)).toHaveValue('Existing');
      fireEvent.change(getByLabelText(/Name/), { target: { value: 'Edited' } });
      fireEvent.click(getByText('Save'));

      await waitFor(() => expect(getByText('Save')).not.toBeDisabled());
      expect(queryByText('Edit Item')).toBeInTheDocument();
      expect(getByLabelText(/Name/)).toHaveValue('Edited');
      expect(footerButton('Close')).not.toBeDisabled();
      expect(isLoading()).toBe(false);
      expect(onUpdate).toHaveBeenLastCalledWith({ name: 'Edited', orgId: 42 }, expect.any(Function));

      // Retrying with the kept values sends them again, still with includeData
      fireEvent.click(getByText('Save'));
      await waitFor(() => expect(queryByText('Edit Item')).not.toBeInTheDocument());
      expect(onUpdate).toHaveBeenLastCalledWith({ name: 'Edited', orgId: 42 }, expect.any(Function));
    });

    it('keeps the modal closed without an unhandled rejection when an async handler calls the callback and then throws', async () => {
      const unhandled = jest.fn();
      process.on('unhandledRejection', unhandled);
      try {
        const onCreate = jest.fn(async (data, callback) => {
          callback();
          await Promise.resolve();
          throw new Error('failed after closing');
        });
        const { getByTestId, getByText, queryByText } = renderProvider({ onCreate });

        fireEvent.click(getByTestId('open-create'));
        fireEvent.click(getByText('Save'));
        expect(queryByText('Create Item')).not.toBeInTheDocument();

        // Let the rejection settle, and give Node a macrotask to report unhandled rejections
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });

        expect(queryByText('Create Item')).not.toBeInTheDocument();
        expect(onCreate).toHaveBeenCalledTimes(1);
        expect(unhandled).not.toHaveBeenCalled();
      } finally {
        process.off('unhandledRejection', unhandled);
      }
    });

    it.each([
      ['true', true],
      ['an object without then', { ok: true }],
      ['an object with a non-function then', { then: 'not a function' }],
    ])('treats a handler returning %s as callback style', async (_, returnValue) => {
      let close: () => void = () => {};
      const onCreate = jest.fn((data, callback) => {
        close = callback;
        return returnValue;
      });
      const { getByTestId, getByText, queryByText } = renderProvider({ onCreate });

      fireEvent.click(getByTestId('open-create'));
      fireEvent.click(getByText('Save'));
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });

      // Still open and loading: the return value doesn't close the modal
      expect(queryByText('Create Item')).toBeInTheDocument();
      expect(getByText('Save')).toBeDisabled();
      expect(isLoading()).toBe(true);

      act(() => close());
      expect(queryByText('Create Item')).not.toBeInTheDocument();
    });

    describe('callback-style handlers (unchanged)', () => {
      it('closes the modal when the handler calls the callback', () => {
        const onCreate = jest.fn((data, callback) => callback());
        const { getByTestId, getByText, queryByText } = renderProvider({ onCreate });

        fireEvent.click(getByTestId('open-create'));
        fireEvent.click(getByText('Save'));

        // Synchronous, as before: no awaiting needed
        expect(queryByText('Create Item')).not.toBeInTheDocument();
      });

      it('closes the modal when the handler calls the callback later', () => {
        jest.useFakeTimers();
        try {
          const onUpdate = jest.fn((data, callback) => { setTimeout(callback, 100); });
          const { getByTestId, getByText, queryByText } = renderProvider({ onUpdate });

          fireEvent.click(getByTestId('open-edit'));
          fireEvent.click(getByText('Save'));
          expect(getByText('Save')).toBeDisabled();
          expect(queryByText('Edit Item')).toBeInTheDocument();

          act(() => { jest.advanceTimersByTime(100); });
          expect(queryByText('Edit Item')).not.toBeInTheDocument();
        } finally {
          jest.useRealTimers();
        }
      });

      it('stays open and loading while the handler has not called the callback', () => {
        const onCreate = jest.fn(() => undefined);
        const { getByTestId, getByText, queryByText } = renderProvider({ onCreate });

        fireEvent.click(getByTestId('open-create'));
        fireEvent.click(getByText('Save'));

        expect(queryByText('Create Item')).toBeInTheDocument();
        expect(getByText('Save')).toBeDisabled();
        expect(isLoading()).toBe(true);
      });

      it('closes once for an async handler that calls the callback', async () => {
        const onCreate = jest.fn(async (data, callback) => {
          await Promise.resolve();
          callback();
        });
        const { getByTestId, getByText, queryByText } = renderProvider({ onCreate });

        fireEvent.click(getByTestId('open-create'));
        fireEvent.click(getByText('Save'));

        await waitFor(() => expect(queryByText('Create Item')).not.toBeInTheDocument());
        // Reopening shows a fresh modal that isn't closed by a late second resolution
        fireEvent.click(getByTestId('open-create'));
        await act(async () => { await Promise.resolve(); });
        expect(queryByText('Create Item')).toBeInTheDocument();
      });
    });
  });

  describe('FormCreateModalButton without provider', () => {
    it('should log error when clicked without FormModalProvider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <TestWrapper>
          <FormCreateModalButton>Create</FormCreateModalButton>
        </TestWrapper>
      );

      fireEvent.click(getByRole('button'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('showCreateModal')
      );

      consoleSpy.mockRestore();
    });

    it('should call custom onClick even without provider', () => {
      const mockClick = jest.fn();
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <TestWrapper>
          <FormCreateModalButton onClick={mockClick}>Create</FormCreateModalButton>
        </TestWrapper>
      );

      fireEvent.click(getByRole('button'));
      expect(mockClick).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('FormEditModalButton without provider', () => {
    it('should log error when clicked without FormModalProvider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <TestWrapper>
          <FormEditModalButton state={{ name: 'test' }}>Edit</FormEditModalButton>
        </TestWrapper>
      );

      fireEvent.click(getByRole('button'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('showEditModal')
      );

      consoleSpy.mockRestore();
    });

    it('should call custom onClick even without provider', () => {
      const mockClick = jest.fn();
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByRole } = render(
        <TestWrapper>
          <FormEditModalButton state={{ name: 'test' }} onClick={mockClick}>Edit</FormEditModalButton>
        </TestWrapper>
      );

      fireEvent.click(getByRole('button'));
      expect(mockClick).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });

  describe('useFormModal default context', () => {
    it('should return hasProvider false outside provider', () => {
      const TestComponent = () => {
        const { hasProvider } = useFormModal();
        return <span data-testid="has">{hasProvider.toString()}</span>;
      };

      const { getByTestId } = render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      expect(getByTestId('has')).toHaveTextContent('false');
    });

    it('should log error when calling default showCreateModal', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return <button onClick={() => showCreateModal()} data-testid="btn">Call</button>;
      };

      const { getByTestId } = render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      fireEvent.click(getByTestId('btn'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('showCreateModal')
      );

      consoleSpy.mockRestore();
    });

    it('should log error when calling default showEditModal', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return <button onClick={() => showEditModal({ name: 'x' })} data-testid="btn">Call</button>;
      };

      const { getByTestId } = render(
        <TestWrapper>
          <TestComponent />
        </TestWrapper>
      );

      fireEvent.click(getByTestId('btn'));
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('showEditModal')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('FormModalProvider with validate', () => {
    it('should pass validate to FormProvider for create modal', () => {
      const mockOnCreate = jest.fn();
      const mockValidate = jest.fn(() => ({ name: 'Name is required' }));

      const submitFormFields = {
        name: { initialValue: '', label: 'Name', required: false, formProps: {} },
      };

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open">
            Create
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            initialState={{ name: '' }}
            onCreate={mockOnCreate}
            validate={mockValidate}
            createModalTitle="Validate Test"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open'));
      fireEvent.click(getByText('Save'));

      // validate should be called and prevent submission
      expect(mockValidate).toHaveBeenCalled();
      expect(mockOnCreate).not.toHaveBeenCalled();
    });
  });

  describe('FormModalProvider with dialogClassName and width', () => {
    it('should render create modal with dialogClassName and width', () => {
      const mockOnCreate = jest.fn();

      const submitFormFields = {
        name: { initialValue: '', label: 'Name', formProps: {} },
      };

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open">
            Create
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={submitFormFields}
            initialState={{ name: '' }}
            onCreate={mockOnCreate}
            dialogClassName="custom-dialog"
            width={75}
            createModalTitle="Width Test"
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open'));
      // Modal renders with the title
      expect(getByText('Width Test')).toBeInTheDocument();
    });
  });

  describe('FormModalProvider with modalChildren', () => {
    const modalFormFields = {
      name: { initialValue: '', label: 'Name', formProps: {} },
      email: { initialValue: '', label: 'Email', formProps: {} },
    };

    it('should render modalChildren in create modal', () => {
      const mockOnCreate = jest.fn();

      const TestComponent = () => {
        const { showCreateModal } = useFormModal();
        return (
          <button onClick={() => showCreateModal()} data-testid="open">
            Create
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={modalFormFields}
            initialState={{ name: '', email: '' }}
            onCreate={mockOnCreate}
            createModalTitle="Create With Children"
            modalChildren={<div data-testid="custom-child">Custom Create Content</div>}
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('open'));
      expect(getByText('Create With Children')).toBeInTheDocument();
      expect(getByTestId('custom-child')).toBeInTheDocument();
      expect(getByTestId('custom-child')).toHaveTextContent('Custom Create Content');
    });

    it('should render modalChildren in edit modal', () => {
      const mockOnUpdate = jest.fn();

      const TestComponent = () => {
        const { showEditModal } = useFormModal();
        return (
          <button onClick={() => showEditModal({ name: 'John', email: 'john@test.com' })} data-testid="edit">
            Edit
          </button>
        );
      };

      const { getByTestId, getByText } = render(
        <TestWrapper>
          <FormModalProvider
            formFields={modalFormFields}
            initialState={{ name: '', email: '' }}
            onUpdate={mockOnUpdate}
            editModalTitle="Edit With Children"
            modalChildren={<div data-testid="custom-edit-child">Custom Edit Content</div>}
          >
            <TestComponent />
          </FormModalProvider>
        </TestWrapper>
      );

      fireEvent.click(getByTestId('edit'));
      expect(getByText('Edit With Children')).toBeInTheDocument();
      expect(getByTestId('custom-edit-child')).toBeInTheDocument();
      expect(getByTestId('custom-edit-child')).toHaveTextContent('Custom Edit Content');
    });
  });

  describe('Component Export Verification', () => {
    it('should export FormModal as function', () => {
      expect(typeof FormModal).toBe('function');
    });

    it('should export FormFieldsRenderer as function', () => {
      expect(typeof FormFieldsRenderer).toBe('function');
    });

    it('should export FormModalProvider as function', () => {
      expect(typeof FormModalProvider).toBe('function');
    });

    it('should export useFormModal as function', () => {
      expect(typeof useFormModal).toBe('function');
    });

    it('should export FormCreateModalButton as function', () => {
      expect(typeof FormCreateModalButton).toBe('function');
    });

    it('should export FormEditModalButton as function', () => {
      expect(typeof FormEditModalButton).toBe('function');
    });
  });
});
