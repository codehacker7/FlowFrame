import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSelector } from 'react-redux';

const itemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high']),
  assignee: z.string().optional(),
  estimatedHours: z.number().optional(),
  featureId: z.string().optional(),
});

const EditTaskModal = ({
  isOpen,
  onClose,
  item,
  isFeatureModal,
  mode,
  onSave,
  onDelete,
  selectedProject,
}) => {
  const [isCreatingNewFeature, setIsCreatingNewFeature] = React.useState(false);
  const [newFeatureTitle, setNewFeatureTitle] = React.useState('');

  const features = useSelector(state => state.aiEpic.data.features);

  const form = useForm({
    resolver: zodResolver(itemSchema),
  });

  useEffect(() => {
    if (item) {
      form.reset({
        title: item.title || '',
        description: item.description || '',
        priority: item.priority || 'medium',
        assignee: item.assignee || '',
        estimatedHours: item.estimatedHours || 0,
        featureId: item.featureId || '',
      });
    }
    setIsCreatingNewFeature(false);
  }, [item, form]);

  const onSubmit = data => {
    if (!selectedProject) return;

    if (isFeatureModal) {
      const updatedFeature = {
        id: item?.id || Date.now().toString(),
        title: data.title,
        description: data.description,
        priority: data.priority,
        assignee: data.assignee || undefined,
        estimatedHours: data.estimatedHours,
        projectId: selectedProject.id,
        isApproved: item?.isApproved || false,
        createdAt: item?.createdAt || new Date().toString(),
        tasks: item?.tasks || [],
      };
      onSave(item.id, updatedFeature);
    } else {
      const updatedTask = {
        id: item?.id || Date.now().toString(),
        title: data.title,
        description: data.description,
        priority: data.priority,
        assignee: data.assignee || undefined,
        estimatedHours: data.estimatedHours,
        projectId: selectedProject.id,
        featureId: isCreatingNewFeature ? uuidv4() : data.featureId,
        featureTitle: isCreatingNewFeature
          ? newFeatureTitle
          : features[data.featureId].title,
        isApproved: item?.isApproved || false,
        createdAt: item?.createdAt || new Date().toString(),
      };
      onSave(item.id, updatedTask);
    }

    onClose();
    form.reset();
  };

  const handleDelete = () => {
    if (item && onDelete) {
      onDelete({ itemId: item.id });
      onClose();
    }
  };

  const handleClose = () => {
    onClose();
    form.reset();
  };

  if (!selectedProject) return null;

  const modalTitle = isFeatureModal
    ? mode === 'create'
      ? 'Create New Feature'
      : 'Edit Feature'
    : mode === 'create'
      ? 'Create New Task'
      : 'Edit Task';

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <div
              className={cn('w-3 h-3 rounded-full', selectedProject.color)}
            />
            {modalTitle}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={`Enter ${isFeatureModal ? 'feature' : 'task'} title...`}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={`Enter ${isFeatureModal ? 'feature' : 'task'} description...`}
                      className="min-h-[80px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="estimatedHours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estimated Hours</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Hours..."
                        {...field}
                        onChange={e =>
                          field.onChange(parseInt(e.target.value) || 0)
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select priority" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className={cn('grid gap-4 ', 'grid-cols-1')}>
              <FormField
                control={form.control}
                name="featureId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign to Feature</FormLabel>
                    {!isCreatingNewFeature ? (
                      <Select
                        onValueChange={val => {
                          if (val === '__create__') {
                            setIsCreatingNewFeature(true);
                            field.onChange(''); // optional: clear featureId
                          } else {
                            setIsCreatingNewFeature(false);
                            field.onChange(val);
                          }
                        }}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select feature" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {features &&
                            Object.values(features).map(f => (
                              <SelectItem key={f.id} value={f.id}>
                                {f.title}
                              </SelectItem>
                            ))}
                          <SelectItem value="__create__">
                            ➕ Create New Feature
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        placeholder="Enter new feature name..."
                        value={newFeatureTitle}
                        onChange={e => setNewFeatureTitle(e.target.value)}
                      />
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className={cn('grid gap-4', 'grid-cols-1')}>
              {!isFeatureModal && (
                <FormField
                  control={form.control}
                  name="assignee"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assignee</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter assignee..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>

            <DialogFooter className="flex justify-between">
              <div>
                {mode === 'edit' && item && onDelete && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleDelete}
                  >
                    <Trash2 size={16} className="mr-2" />
                    {`Delete ${isFeatureModal ? 'Feature' : 'Task'}`}
                  </Button>
                )}
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit">
                  {mode === 'create'
                    ? `Create ${isFeatureModal ? 'Feature' : 'Task'}`
                    : 'Save Changes'}
                </Button>
              </div>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default EditTaskModal;
