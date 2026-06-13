import E from '../../ui_core/E';
import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Button from '../../tippler_ui/Button';
import OrderedItems from '../../tippler_ui/OrderedItems';
import IconField from '../../components/IconField';
import FieldType from '../../enums/FieldType';
export default class RoomsMenuCreate{
	constructor({model}){
		const disposes = (this._disposes = []);
		this.dispose = this.dispose.bind(this);
		this._element = E.div('create');
		this._element.classList.add('category');
		const buttonCreate = new Button({
			model, disposes,
			className:'create-button',
			img:i('AddNewHover'), imgHovering:i('AddNewHover'),
			 imgDisabled:i('AddNew'),
			propertyNameDisabled:'notFilledIn',  
			click:model.createRoom, text :'Create'
		});
		
		const iconFields = [ 
			new IconField({model, icon:i('Label'), title:'Name', propertyName:'name',
				editable:true, cssClass:'name', disposes, isVisible:true}),
			new IconField({model, icon:i('Eye'), title:'Visibility', 
				propertyName:'visibility', disposes,
				propertyNameItems:'visibilities', editable:true, cssClass:'visibility',
				type:FieldType.Select})
		];
		iconFields.forEach(e=>this._element.appendChild(e.element));
		this._element.appendChild(buttonCreate.getElement());
		PropertyBindingFactory.standard(this, model, 'busy', 
			(v)=>_addElseRemoveClass(v, 'busy', this._element));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
}