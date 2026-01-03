import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Modal from "@mui/material/Modal";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import IconButton from "@mui/material/IconButton";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import useAuthStore from "../store/authStore";
import AddImage from "./AddImage";
import JoditEdit from "./JoditEdit";
import styles from "../styles/model.module.css";
import { FIELD_TYPES } from "../constants/formConfigs";
import MapAddress from "./MapAddress";
import { useDropdown } from "../hooks/useDropdown";
import DropdownField from "./DropdownField";
const Model = ({
  // Form configuration
  config,
  // Data
  initialData = null,
  // Callbacks
  onSubmit,
  // Options
  isEdit = false,
  modalWidth = 500,
  includeImg = false,
  includeColor = false,
  includeLanguage = false,
  haveJoditEdit = false,
  // Custom trigger
  trigger = null,
}) => {
  const { LangData, defaultLang } = useAuthStore();

  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({});
  const [nestedData, setNestedData] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [editorContent, setEditorContent] = useState("");
  const [selectedLang, setSelectedLang] = useState(defaultLang);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get config values with defaults
  const { 
    title = 'Item', 
    fields = [], 
    defaultValues = {}, 
    idField = 'id',
    nestedArrays = [] 
  } = config || {};

  const modalStyle = useMemo(() => ({
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    width: modalWidth,
    maxWidth: "95vw",
    bgcolor: "background.paper",
    boxShadow: 24,
    p: 3,
    maxHeight: "90vh",
    overflowY: "auto",
    borderRadius: 2,
  }), [modalWidth]);

  useEffect(() => {
    if (!open) return;
    
    const { 
      fields: configFields = [], 
      defaultValues: configDefaults = {}, 
      idField: configIdField = 'id',
      nestedArrays: configNestedArrays = [] 
    } = config || {};
  
    if (isEdit && initialData) {
      // Populate with existing data
      const data = { ...configDefaults };
      configFields.forEach(({ key }) => {
        data[key] = initialData[key] ?? configDefaults[key] ?? '';
      });
      if (initialData[configIdField]) {
        data[configIdField] = initialData[configIdField];
      }
      setFormData(data);
  
      // Initialize nested arrays
      const nested = {};
      configNestedArrays.forEach(({ key }) => {
        nested[key] = initialData[key] || [];
      });
      setNestedData(nested);
  
      // Image
      if (initialData.picLink) {
        setPreviewUrl(initialData.picLink);
      }
      // Editor
      if (initialData.privacyText) {
        setEditorContent(initialData.privacyText);
      }
    } else {
      // Reset to defaults
      setFormData({ ...configDefaults });
      const nested = {};
      configNestedArrays.forEach(({ key }) => {
        nested[key] = [];
      });
      setNestedData(nested);
      setPreviewUrl(null);
      setImageFile(null);
      setEditorContent('');
    }
    setSelectedLang(defaultLang);
  }, [open, isEdit, initialData, config, defaultLang]);
  const handleOpen = useCallback(() => setOpen(true), []);
  
  const handleClose = useCallback(() => {
    setOpen(false);
    setFormData({});
    setNestedData({});
    setImageFile(null);
    setPreviewUrl(null);
    setEditorContent('');
    setIsSubmitting(false);
  }, []);

  const handleInputChange = useCallback((key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleNestedChange = useCallback((arrayKey, index, fieldKey, value) => {
    setNestedData(prev => {
      const updated = { ...prev };
      updated[arrayKey] = [...(updated[arrayKey] || [])];
      updated[arrayKey][index] = { ...updated[arrayKey][index], [fieldKey]: value };
      return updated;
    });
  }, []);

  const addNestedItem = useCallback((arrayKey, defaults) => {
    setNestedData(prev => ({
      ...prev,
      [arrayKey]: [...(prev[arrayKey] || []), { ...defaults }],
    }));
  }, []);

  const removeNestedItem = useCallback((arrayKey, index) => {
    setNestedData(prev => ({
      ...prev,
      [arrayKey]: prev[arrayKey].filter((_, i) => i !== index),
    }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const submitData = { ...formData };

      // Add nested arrays
      nestedArrays.forEach(({ key }) => {
        submitData[key] = nestedData[key] || [];
      });

      // Add extras
      if (includeLanguage) submitData.language = selectedLang;
      if (imageFile) submitData.image = imageFile;
      if (haveJoditEdit) submitData.privacyText = editorContent;

      // Remove id for add, keep for edit
      if (!isEdit) {
        delete submitData[idField];
        delete submitData.id;
      }

      await onSubmit(submitData, isEdit);
      handleClose();
    } catch (error) {
      console.error("Submit error:", error);
      alert("Error saving. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }, [formData, nestedData, nestedArrays, isEdit, idField, includeLanguage, selectedLang, imageFile, haveJoditEdit, editorContent, onSubmit, handleClose]);

  const renderField = useCallback((field, value, onChange) => {
    const { key, label, type = FIELD_TYPES.TEXT, required, options, locationKey, dropdownKey, valueKey = 'id', labelKey = 'name' } = field;   // Handle LOCATION type
   if (type === FIELD_TYPES.LOCATION) {
    return (
      <MapAddress
        address={value || ''}
        location={formData[locationKey] || ''}
        onAddressChange={(addr) => onChange(key, addr)}
        onLocationChange={(loc) => onChange(locationKey, loc)}
      />
    );
  }

  // Handle DROPDOWN type - dynamic options from API
  if (type === FIELD_TYPES.DROPDOWN) {
    return (
      <DropdownField
        label={label}
        value={value}
        onChange={(val) => onChange(key, val)}
        dropdownKey={dropdownKey}
        valueKey={valueKey}
        labelKey={labelKey}
        required={required}
      />
    );
  }

  // Handle SELECT type - static options
  if (type === FIELD_TYPES.SELECT && options) {
    return (
      <TextField
        select
        label={label}
        value={value || ''}
        onChange={(e) => onChange(key, e.target.value)}
        required={required}
        size="small"
        fullWidth
      >
        {options.map(opt => (
          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
        ))}
      </TextField>
    );
  }
  
    // Handle TEXTAREA type
    if (type === FIELD_TYPES.TEXTAREA) {
      return (
        <TextField
          label={label}
          value={value || ''}
          onChange={(e) => onChange(key, e.target.value)}
          required={required}
          size="small"
          fullWidth
          multiline
          rows={3}
        />
      );
    }
  
    // Default: TEXT, NUMBER, EMAIL, PASSWORD, DATE
    return (
      <TextField
        label={label}
        type={type}
        value={value || ''}
        onChange={(e) => onChange(key, e.target.value)}
        required={required}
        size="small"
        fullWidth
      />
    );
  }, [formData]);

  // Default or custom trigger
  const triggerElement = trigger || (
    isEdit ? (
      <IconButton onClick={handleOpen} size="small" color="primary">
        <Pencil size={18} />
      </IconButton>
    ) : (
      <Button variant="contained" onClick={handleOpen} startIcon={<Plus size={18} />}>
        Add {title}
      </Button>
    )
  );

  return (
    <>
      {React.cloneElement(triggerElement, { onClick: handleOpen })}

      <Modal open={open} onClose={handleClose}>
        <Box sx={modalStyle}>
          <form onSubmit={handleSubmit}>
            <h4 style={{ textAlign: "center", marginBottom: 24 }}>
              {isEdit ? `Edit ${title}` : `Add ${title}`}
            </h4>

            {/* Language selector */}
            {includeLanguage && LangData?.length > 0 && (
              <div className={styles.field__body}>
                <TextField
                  select
                  label="Language"
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(Number(e.target.value))}
                  fullWidth
                  size="small"
                >
                  {LangData.map(opt => (
                    <MenuItem key={opt.code} value={opt.code}>{opt.name}</MenuItem>
                  ))}
                </TextField>
              </div>
            )}

            {/* Main fields - 2 column grid */}
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mb: 3 }}>
  {fields.map((field) => (
    <Box 
      key={field.key} 
      sx={(field.type === FIELD_TYPES.TEXTAREA || field.type === FIELD_TYPES.LOCATION) 
        ? { gridColumn: "span 2" } 
        : {}
      }
    >
      {renderField(field, formData[field.key], handleInputChange)}
    </Box>
  ))}
</Box>

            {/* Nested arrays */}
            {nestedArrays.map(({ key, title: nestedTitle, fields: nestedFields, defaultValues: nestedDefaults }) => (
              <Box key={key} sx={{ mb: 3 }}>
                <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                  <h5 style={{ margin: 0 }}>{nestedTitle}</h5>
                  <Button size="small" onClick={() => addNestedItem(key, nestedDefaults)} startIcon={<Plus size={16} />}>
                    Add
                  </Button>
                </Box>

                {(nestedData[key] || []).map((item, index) => (
                  <Accordion key={index} defaultExpanded={index === (nestedData[key]?.length || 0) - 1}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center", pr: 2 }}>
                        <span>{nestedTitle} {index + 1}</span>
                        <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); removeNestedItem(key, index); }}>
                          <Trash2 size={16} />
                        </IconButton>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2 }}>
                        {nestedFields.map((field) => (
                          <Box key={field.key} sx={field.type === FIELD_TYPES.TEXTAREA ? { gridColumn: "span 2" } : {}}>
                            {renderField(field, item[field.key], (_, val) => handleNestedChange(key, index, field.key, val))}
                          </Box>
                        ))}
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                ))}

                {(!nestedData[key] || nestedData[key].length === 0) && (
                  <Box sx={{ textAlign: "center", py: 2, color: "text.secondary", border: "1px dashed #ccc", borderRadius: 1 }}>
                    No {nestedTitle.toLowerCase()} added
                  </Box>
                )}
              </Box>
            ))}

            {/* Image upload */}
            {includeImg && (
              <div className="mb-4">
                <label>Image {!isEdit && <span style={{ color: 'red' }}>*</span>}</label>
                <AddImage onImageChange={(file, preview) => { setImageFile(file); setPreviewUrl(preview); }} initialImage={previewUrl} />
              </div>
            )}

            {/* Color picker */}
            {includeColor && (
              <div className={styles.field__body}>
                <TextField type="color" label="Color" value={formData.colorHex || "#000000"} onChange={(e) => handleInputChange("colorHex", e.target.value)} fullWidth size="small" />
              </div>
            )}

            {/* Rich text editor */}
            {haveJoditEdit && (
              <JoditEdit initialContent={editorContent} setInitialContent={setEditorContent} />
            )}

            {/* Actions */}
            <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2, mt: 3 }}>
              <Button variant="outlined" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : isEdit ? "Update" : "Save"}
              </Button>
            </Box>
          </form>
        </Box>
      </Modal>
    </>
  );
};

export default React.memo(Model);