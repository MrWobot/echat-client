import i from '../ui_core/i';
import isNullOrUndefined from '../core/isNullOrUndefined';
import _createImageButton from '../ui_core/_createImageButton';
import DynamicIcon from '../ui_core/DynamicIcon';
import E from '../ui_core/E';
import PropertyBindingFactory from '../mvvm/PropertyBindingFactory';
import EditableTextField from '../tippler_ui/EditableTextField';
import Select from '../tippler_ui/Select';
import TextBlock from '../tippler_ui/TextBlock';
import FieldType from '../enums/FieldType';
import _createTitleAbove from './_createTitleAbove';
import './IconField.css';
export default class IconField{
    constructor({model, disposes, icon, multiLine, editable, entries,
			propertyName, validate, title, extraInfo, cssClass, type, propertyNameItems,
			methodNameFinishedEditing, propertyNameVisible, defaultAbove}) {
		const editableGlobal = editable;
		this.dispose = this.dispose.bind(this);
		
		this._element = E.div('icon-field');
		this._element.classList.add(multiLine?'multi-line':'not-multi-line');
		this._iconElement = E.div('icon');
		this._iconImgElement = E.img();
		const img = E.img();
		if(icon instanceof(DynamicIcon)){
			const handleChanged = ({src})=>img.src = src;
			this._iconImgElement.src = icon.src;
			icon.addEventListener('changed', handleChanged);
			disposes.push(()=>icon.removeEventListener('changed', handleChanged));
		}
		else{
			this._iconImgElement.src = icon;
		}
		this._iconElement.appendChild(this._iconImgElement);
		if(cssClass)
			this._element.classList.add(cssClass);
		if(multiLine)
		{	
			this._text = editable?
				new EditableTextField({placeholder:'...', 
					propertyName, model, editOnClick:true,
					multiLine, separateTextElement:multiLine,
					validate, editOnClickText:true,
					methodNameFinishedEditing
				})
				:new TextBlock({model, propertyName});
			if(title){
				this._titleElement = E.div('title');
				this._titleElement.textContent = title;
				this._element.appendChild(this._titleElement);
			}
			this._element.appendChild(this._text.element);
			this._text.element.insertBefore(this._iconElement, this._text.element.childNodes[0]);
		}
		else
		{
			this._element.appendChild(this._iconElement);
			if(entries){
				this._element.classList.add('multiple-entries');
					entries.forEach(({propertyName, validate, title, cssClass, type, 
						propertyNameItems, methodNameFinishedEditing, defaultAbove, editable})=>{
							if(isNullOrUndefined(editable))
								editable = editableGlobal;
							if(title){
								this._element.appendChild(_createTitleAbove({
									model, disposes, icon, propertyName, 
									validate, editable, title, extraInfo, cssClass:'rhs',
									methodNameFinishedEditing,
									propertyNameItems, defaultAbove,
									type, editButtonInTitle:true
								}));
							}
							else{
								throw new Error('Not implemented');
							}
					});
			}
			else{	
				if(title){
					
					this._element.appendChild(_createTitleAbove({
						model, disposes, icon, propertyName, 
						validate, editable, title, extraInfo, cssClass:'rhs',
						methodNameFinishedEditing,
						propertyNameItems,
						defaultAbove,
						type,
					}));
				}
				else{
					this._bottomRowElement = E.div('bottom-row');
					this._text = editable?
						new EditableTextField({
							placeholder:'...', propertyName, 
							model, editOnClick:true,
							multiLine, separateTextElement:false,
							validate, editOnClickText:true,
							methodNameFinishedEditing
						})
						:new TextBlock({model, propertyName});
					this._bottomRowElement.appendChild(this._text.element);
					this._element.appendChild(this._bottomRowElement);
				}
			}
		}
		if(propertyNameVisible){
			this._visibleChanged = this._visibleChanged.bind(this);
			PropertyBindingFactory.standard(this, model, propertyNameVisible, this._visibleChanged);
		}
	}
	_visibleChanged(value){
		if(value){
			this._element.classList.add('visible');
			this._element.classList.remove('not-visible');
			return;
		}
		this._element.classList.add('not-visible');
		this._element.classList.remove('visible');
	}
	dispose(){
		this.myBindings.dispose();
		if(this._select)
			this._select.removeEventListener('change', this._methodFinishedEditing);
	}
	get element(){
		return this._element;
	}
}