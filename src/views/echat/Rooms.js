import i from '../../ui_core/i';
import _menuToggleButton from './_menuToggleButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import OrderedItems from '../../tippler_ui/OrderedItems';
import Room from './Room';
import './Rooms.css';
export default class Rooms{
	constructor({model}){
		const disposes =[];
		this._disposes = disposes;
		this._element = E.div('rooms');
		this._menuHeaderElements = [
			_menuToggleButton({
				disposes, 
				img:i('Users'), 
				imgActive:i('UsersHover'), 
				className:'button-room-users', 
				me:this, 
				model, 
				propertyNameToggled:'menuExpanded'
			})
		];
		this._orderedItems = new OrderedItems({element:this._element,
			model, propertyNameItems:'entries', 
			createView:(model)=>new Room({model})});
	}
	get element(){
		return this._element;
	}
	get menuHeaderElements(){
		return this._menuHeaderElements;
	}
	//DISPOSE CHECKED
	dispose(){
		this._disposes.forEach(d=>d());
		this._room?.dispose();
		this.myBindings?.dispose();
	}
}