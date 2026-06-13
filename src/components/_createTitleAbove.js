import isNullOrUndefined from '../core/isNullOrUndefined';
import E from '../ui_core/E';
import EditableTextField from '../tippler_ui/EditableTextField';
import Select from '../tippler_ui/Select';
import MultiSelect from '../tippler_ui/MultiSelect';
import TextBlock from '../tippler_ui/TextBlock';
import TagsEditor from '../tippler_ui/TagsEditor';
import FieldType from '../enums/FieldType';
import LocationSummary from '../tippler_ui/LocationSummary';
import './IconField.css';
export default function _createTitleAbove({model, disposes, icon, propertyName, validate, editable, title, extraInfo, cssClass, methodNameFinishedEditing, propertyNameItems, type, editButtonInTitle, defaultAbove})
{
	const element = E.div('title-above-text');
	if(cssClass)
		element.classList.add(cssClass);
	const titleElement = E.div('title');
	titleElement.innerHTML = title;
	const topRowElement = E.div('top-row');
	topRowElement.appendChild(titleElement);
	if(extraInfo){
		const extraInfoElement = E.div('extra-info');
		extraInfoElement.textContent=extraInfo;
		topRowElement.appendChild(extraInfoElement);
	}
	const bottomRowElement = E.div('bottom-row');
	const methodFinishedEditing = model[methodNameFinishedEditing];
	let content;
	switch(type){
		case FieldType.MultiSelect:
			content = new MultiSelect({model, propertyNameSelectedValues:propertyName, propertyNameItems, itemTextName:'text', itemValueName:'value', defaultAbove});
			if(methodFinishedEditing)
				disposes.push(content.addEventListener('changed', methodFinishedEditing));
			break;
		case FieldType.Select:
			content = new Select({model, propertyNameSelectedValue:propertyName, propertyNameItems, itemTextName:'text', itemValueName:'value', defaultAbove});
			if(methodFinishedEditing)
				disposes.push(content.addEventListener('changed', methodFinishedEditing));
			break;
		case FieldType.Location:
			content = new LocationSummary({model, propertyNameAbstractLocation:propertyName, editable});
			if(methodFinishedEditing)
				disposes.push(content.addEventListener('changed', methodFinishedEditing));
			break;
		case FieldType.TagsEditor:
			content = new TagsEditor({model, propertyNameTags:propertyName, editable});
			if(methodFinishedEditing)
				disposes.push(content.addEventListener('changed', methodFinishedEditing));
			break;
		default:
			content = editable?
				new EditableTextField({
					placeholder:'...', propertyName, 
					model, editOnClick:true,
					multiLine:false, separateTextElement:false,
					validate, editOnClickText:true,
					methodNameFinishedEditing
				})
				:new TextBlock({model, propertyName});
			if(editable&&editButtonInTitle){
				topRowElement.appendChild(content.editButton);
			}
			break;
	}
	if(content?.dispose){
		disposes.push(content.dispose);
	}
	element.appendChild(topRowElement);
	bottomRowElement.appendChild(content.element);
	element.appendChild(bottomRowElement);
	return element;
}