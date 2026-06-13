import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import ConversationSnapshotsAndFriends from './ConversationSnapshotsAndFriends';
import Rooms from './Rooms';
import Nearby from './Nearby';
import Menu from './Menu';
import Pms from './Pms';
import Walls from './Walls';
import Calendar from './Calendar';
import Users from '../users/Users';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import './Inside.css';
export default class Inside{
	constructor({model}){
		this._model = model;
		this._onMenuViewSet = this._onMenuViewSet.bind(this);
		this._onViewSet = this._onViewSet.bind(this);
		this._specificMenuVisibleChanged = this._specificMenuVisibleChanged.bind(this);
		this._element = E.div('inside');
		this._mainContentElement = E.div('main-content');
		this._element.appendChild(this._mainContentElement);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'menu', ()=>{
			const menuView = new Menu({model:model.menu});
			PropertyBindingFactory.standard(this, model.menu, 'specificMenuVisible', this._specificMenuVisibleChanged);
			return menuView;
		}, this._onMenuViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'users', ()=> new Users({model:model.users}), this._onViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'pms', ()=> new Pms({model:model.pms}), this._onViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'calendar', ()=> new Calendar({model:model.calendar}), this._onViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'walls', ()=> new Walls({model:model.walls}), this._onViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'rooms', ()=>  new Rooms({model:model.rooms}), this._onViewSet);
		PropertyBindingFactory.carryOverViewModelAsView(this, model, 'nearby', ()=>  new Nearby({model:model.nearby}), this._onViewSet);
	}
	get element(){
		return this._element;
	}
	_specificMenuVisibleChanged(value){
		_addElseRemoveClass(value, 'specific-menu-visible', this._element);
	}
	_onMenuViewSet(newView, oldView){
		if(!isNullOrUndefined(oldView)){
			this._element.removeChild(oldView.element);
		}
		if(!isNullOrUndefined(newView)){
			this._element.insertBefore(newView.element, this._mainContentElement);
		}
	}
	_onViewSet(newView, oldView){
		const menuView = this.getMenu();
		if(!isNullOrUndefined(oldView)){
			if(oldView.menuHeaderElements)
				menuView.removeHeaderChildElements(oldView.menuHeaderElements);
			this._mainContentElement.removeChild(oldView.element);
		}
		if(!isNullOrUndefined(newView)){
			console.log(newView);
			if(newView.menuHeaderElements)
				menuView.addHeaderChildElements(newView.menuHeaderElements);
			this._mainContentElement.appendChild(newView.element);
		}
	}
}