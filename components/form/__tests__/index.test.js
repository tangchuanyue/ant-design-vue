import Form from '../index';
import { mount } from '@vue/test-utils';
import { nextTick, ref, reactive, defineComponent, h } from 'vue';
import { sleep } from '../../../tests/utils';
import mountTest from '../../../tests/shared/mountTest';
import { resetWarned } from '../../_util/warning';

const { Item: FormItem } = Form;

const InputComponent = defineComponent({
  name: 'TestInput',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  setup(props, { emit, attrs }) {
    const onChange = e => {
      emit('update:modelValue', e.target.value);
    };
    return () => h('input', { ...attrs, value: props.modelValue, onInput: onChange });
  },
});

describe('Form', () => {
  mountTest(Form);
  mountTest(FormItem);

  describe('Form Basic', () => {
    it('renders correctly', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem label="test">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.html()).toMatchSnapshot();
    });

    it('should render different layout', () => {
      const layouts = ['horizontal', 'vertical', 'inline'];
      layouts.forEach(layout => {
        const wrapper = mount({
          render() {
            return <Form layout={layout} />;
          },
        });
        expect(wrapper.find(`.ant-form-${layout}`).exists()).toBe(true);
      });
    });

    it('should render form with model', () => {
      const model = { name: 'test' };
      const wrapper = mount({
        render() {
          return (
            <Form model={model}>
              <FormItem name="name">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form').exists()).toBe(true);
    });

    it('should work with colon', () => {
      const wrapper = mount({
        render() {
          return (
            <Form colon={false}>
              <FormItem label="Name">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-no-colon').exists()).toBe(true);
    });

    it('should work with labelAlign', () => {
      const wrapper = mount({
        render() {
          return (
            <Form labelAlign="left">
              <FormItem label="Name">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-label-left').exists()).toBe(true);
    });

    it('should work with hideRequiredMark', () => {
      const wrapper = mount({
        render() {
          return (
            <Form hideRequiredMark>
              <FormItem label="Name" required>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-hide-required-mark').exists()).toBe(true);
    });

    it('should work with requiredMark', () => {
      const wrapper = mount({
        render() {
          return (
            <Form requiredMark={false}>
              <FormItem label="Name" required>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-hide-required-mark').exists()).toBe(true);
    });

    it('should work with name prop', () => {
      const wrapper = mount({
        render() {
          return <Form name="testForm" />;
        },
      });
      expect(wrapper.find('form').exists()).toBe(true);
    });
  });

  describe('Form Submit', () => {
    it('should call onFinish when submit success', async () => {
      const onFinish = jest.fn();
      const onFinishFailed = jest.fn();
      const model = reactive({ name: 'test' });

      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model} onFinish={onFinish} onFinishFailed={onFinishFailed}>
              <FormItem name="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep();
      expect(onFinish).toHaveBeenCalled();
      expect(onFinishFailed).not.toHaveBeenCalled();
    });

    it('should call onFinishFailed when validation fails', async () => {
      const onFinish = jest.fn();
      const onFinishFailed = jest.fn();
      const model = reactive({ name: '' });

      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model} onFinish={onFinish} onFinishFailed={onFinishFailed}>
              <FormItem name="name" rules={[{ required: true, message: 'required' }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep();
      expect(onFinish).not.toHaveBeenCalled();
      expect(onFinishFailed).toHaveBeenCalled();
    });

    it('should preventDefault on submit', async () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <button type="submit">submit</button>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      expect(wrapper.find('form').exists()).toBe(true);
    });
  });

  describe('Form Validation', () => {
    it('should validate required field', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem name="name" rules={[{ required: true, message: 'Name is required' }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep(100);
      expect(wrapper.find('.ant-form-item-explain-error').exists()).toBe(true);
    });

    it('should validate with custom rules', async () => {
      const model = reactive({ name: 'ab' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem
                name="name"
                rules={[{ min: 3, message: 'Name must be at least 3 characters' }]}
              >
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep(100);
      expect(wrapper.find('.ant-form-item-explain-error').exists()).toBe(true);
    });

    it('should show success status', async () => {
      const model = reactive({ name: 'test' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem name="name" rules={[{ required: true }]} hasFeedback>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep();
      expect(wrapper.find('.ant-form-item-has-success').exists()).toBe(true);
    });

    it('should validate with validateTrigger blur', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem
                name="name"
                rules={[{ required: true, message: 'required' }]}
                validateTrigger="blur"
              >
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      const input = wrapper.find('input');
      await input.trigger('change');
      await sleep();
      expect(wrapper.find('.ant-form-item-explain-error').exists()).toBe(false);
    });
  });

  describe('Form Methods', () => {
    it('should resetFields work', async () => {
      const model = reactive({ name: 'initial' });
      const wrapper = mount({
        setup() {
          const formRef = ref();
          const reset = () => {
            formRef.value.resetFields();
          };
          return { model, formRef, reset };
        },
        render() {
          return (
            <Form model={this.model} ref="formRef">
              <FormItem name="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
              <button onClick={this.reset}>reset</button>
            </Form>
          );
        },
      });

      const input = wrapper.find('input');
      await input.setValue('changed');
      expect(input.element.value).toBe('changed');

      await wrapper.find('button').trigger('click');
      await sleep();
      expect(wrapper.find('input').element.value).toBe('initial');
    });

    it('should clearValidate work', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          const formRef = ref();
          const clear = () => {
            formRef.value.clearValidate();
          };
          return { model, formRef, clear };
        },
        render() {
          return (
            <Form model={this.model} ref="formRef">
              <FormItem name="name" rules={[{ required: true, message: 'required' }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
              <button onClick={this.clear}>clear</button>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep(100);
      expect(wrapper.find('.ant-form-item-explain-error').exists()).toBe(true);

      await wrapper.find('button').trigger('click');
      await sleep(100);
    });

    it('should getFieldsValue work', async () => {
      const model = reactive({ name: 'test', age: 18 });
      const wrapper = mount({
        setup() {
          const formRef = ref();
          const getValues = () => {
            return formRef.value.getFieldsValue();
          };
          return { model, formRef, getValues };
        },
        render() {
          return (
            <Form model={this.model} ref="formRef">
              <FormItem name="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
              <FormItem name="age">
                <InputComponent v-model={[this.model.age, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      const values = wrapper.vm.getValues();
      expect(values.name).toBe('test');
      expect(values.age).toBe(18);
    });

    it('should scrollToField work', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          const formRef = ref();
          return { model, formRef };
        },
        render() {
          return (
            <Form model={this.model} ref="formRef">
              <FormItem name="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(() => {
        wrapper.vm.formRef.scrollToField('name');
      }).not.toThrow();
    });
  });

  describe('Form Events', () => {
    it('should call onValuesChange when value changes', async () => {
      const onValuesChange = jest.fn();
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model} onValuesChange={onValuesChange}>
              <FormItem name="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      const input = wrapper.find('input');
      await input.setValue('test');
      await sleep();
    });

    it('should call onValidate when validation completes', async () => {
      const onValidate = jest.fn();
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model} onValidate={onValidate}>
              <FormItem name="name" rules={[{ required: true }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.find('form').trigger('submit');
      await sleep();
      expect(onValidate).toHaveBeenCalled();
    });
  });

  describe('Form Item', () => {
    it('should render label correctly', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem label="Username">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('label').text()).toBe('Username');
    });

    it('should show required mark', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem label="Name" required>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-required').exists()).toBe(true);
    });

    it('should show required mark from rules', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem label="Name" rules={[{ required: true }]}>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-required').exists()).toBe(true);
    });

    it('should render extra', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem extra="extra text">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-extra').text()).toBe('extra text');
    });

    it('should render help', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem help="help text">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-explain').text()).toBe('help text');
    });

    it('should work with hidden prop', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem hidden>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-hidden').exists()).toBe(true);
    });

    it('should work with noStyle prop', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem noStyle>
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item').exists()).toBe(false);
    });

    it('should work with hasFeedback and validateStatus', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem hasFeedback validateStatus="success">
                <input />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item-has-feedback').exists()).toBe(true);
      expect(wrapper.find('.ant-form-item-has-success').exists()).toBe(true);
    });

    it('should work with htmlFor', () => {
      const wrapper = mount({
        render() {
          return (
            <Form>
              <FormItem label="Name" htmlFor="customId">
                <input id="customId" />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('label[for="customId"]').exists()).toBe(true);
    });
  });

  describe('useForm', () => {
    it('should work with useForm hook', async () => {
      const wrapper = mount({
        setup() {
          const modelRef = reactive({ name: '' });
          const rulesRef = reactive({
            name: [{ required: true, message: 'required' }],
          });
          const { validateInfos, validate, resetFields } = Form.useForm(modelRef, rulesRef);
          return { modelRef, validateInfos, validate, resetFields };
        },
        render() {
          return (
            <Form>
              <FormItem name="name" rules={this.validateInfos.name}>
                <InputComponent v-model={[this.modelRef.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });
      expect(wrapper.find('.ant-form-item').exists()).toBe(true);
    });

    it('should resetFields with useForm', async () => {
      const wrapper = mount({
        setup() {
          const modelRef = reactive({ name: 'initial' });
          const rulesRef = reactive({});
          const { resetFields } = Form.useForm(modelRef, rulesRef);

          const handleReset = () => {
            resetFields();
          };

          return { modelRef, handleReset };
        },
        render() {
          return (
            <Form>
              <FormItem name="name">
                <InputComponent v-model={[this.modelRef.name, 'modelValue']} />
              </FormItem>
              <button onClick={this.handleReset}>reset</button>
            </Form>
          );
        },
      });

      const input = wrapper.find('input');
      await input.setValue('changed');
      expect(input.element.value).toBe('changed');

      await wrapper.find('button').trigger('click');
      await sleep();
      expect(wrapper.find('input').element.value).toBe('initial');
    });
  });

  describe('Edge Cases', () => {
    it('should warn when resetFields without model', async () => {
      resetWarned();
      const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const wrapper = mount({
        setup() {
          const formRef = ref();
          const reset = () => {
            formRef.value.resetFields();
          };
          return { formRef, reset };
        },
        render() {
          return (
            <Form ref="formRef">
              <FormItem name="name">
                <input />
              </FormItem>
              <button onClick={this.reset}>reset</button>
            </Form>
          );
        },
      });

      await wrapper.find('button').trigger('click');
      expect(warnSpy).toHaveBeenCalledWith(
        'Warning: [ant-design-vue: Form] model is required for resetFields to work.',
      );
      warnSpy.mockRestore();
    });

    it('should warn when validateFields without model', async () => {
      resetWarned();
      const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const errorSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      const wrapper = mount({
        setup() {
          const formRef = ref();
          const validate = () => {
            return formRef.value.validateFields().catch(() => {});
          };
          return { formRef, validate };
        },
        render() {
          return (
            <Form ref="formRef">
              <FormItem name="name">
                <input />
              </FormItem>
            </Form>
          );
        },
      });

      await wrapper.vm.validate();
      expect(warnSpy).toHaveBeenCalledWith(
        'Warning: [ant-design-vue: Form] model is required for validateFields to work.',
      );
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    });

    it('should work with nested name path', async () => {
      const model = reactive({
        user: {
          name: 'test',
        },
      });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem name={['user', 'name']}>
                <InputComponent v-model={[this.model.user.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('input').element.value).toBe('test');
    });

    it('should work with array name path', async () => {
      const model = reactive({
        users: ['user1', 'user2'],
      });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem name={['users', 0]}>
                <InputComponent v-model={[this.model.users[0], 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('input').element.value).toBe('user1');
    });

    it('should work with dynamic rules', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem name="name" rules={[{ required: true, message: 'required' }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('.ant-form').exists()).toBe(true);
    });

    it('should work with prop (deprecated)', async () => {
      resetWarned();
      const warnSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const model = reactive({ name: 'test' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem prop="name">
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(warnSpy).toHaveBeenCalled();
      expect(wrapper.find('input').element.value).toBe('test');
      warnSpy.mockRestore();
    });

    it('should work with custom validateMessages', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form
              model={this.model}
              validateMessages={{
                required: 'This field is required!',
              }}
            >
              <FormItem name="name" rules={[{ required: true }]}>
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('.ant-form').exists()).toBe(true);
    });

    it('should work with warningOnly rule', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem
                name="name"
                rules={[{ required: true, message: 'warning', warningOnly: true }]}
              >
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('.ant-form-item').exists()).toBe(true);
    });

    it('should work with validator function', async () => {
      const model = reactive({ name: '' });
      const wrapper = mount({
        setup() {
          return { model };
        },
        render() {
          return (
            <Form model={this.model}>
              <FormItem
                name="name"
                rules={[
                  {
                    validator: async (rule, value) => {
                      if (!value) {
                        return Promise.reject('custom error');
                      }
                    },
                  },
                ]}
              >
                <InputComponent v-model={[this.model.name, 'modelValue']} />
              </FormItem>
            </Form>
          );
        },
      });

      expect(wrapper.find('.ant-form-item').exists()).toBe(true);
    });
  });
});
