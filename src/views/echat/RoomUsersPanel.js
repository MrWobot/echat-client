import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import spinner1 from '../../components/spinners/spinner1';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserSnapshot from '../users/UserSnapshot';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import Scroller from '../../components/Scroller';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import SortType from '../../enums/SortType';
import './RoomUsersPanel.scss';
export default class RoomUsersPanel{
	constructor({model}){
		this._model = model;
		const disposes = (this._disposes = []);
		
		this.dispose = this.dispose.bind(this);
		this._handleGotUsers = this._handleGotUsers.bind(this);
		this._handleAddUser = this._handleAddUser.bind(this);
		this._handleRemoveUser = this._handleRemoveUser.bind(this);
		this._comparesChanged = this._comparesChanged.bind(this);
		this._handleSortedUsers = this._handleSortedUsers.bind(this);
		this._handleRepositionUser = this._handleRepositionUser.bind(this);
		this._addUserView = this._addUserView.bind(this);
		this._element = E.div('room-users-panel');
		this._currentUsers =[];
		disposes.push(model.addEventListener('gotUsers', this._handleGotUsers));
		disposes.push(model.addEventListener('addUser', this._handleAddUser))
		disposes.push(model.addEventListener('removeUser', this._handleRemoveUser));
		disposes.push(model.addEventListener('sortedUsers', this._handleSortedUsers));
		disposes.push(model.addEventListener('repositionUser', this._handleRepositionUser));
		this._filtersElement = E.div('filters');
		this._element.appendChild(this._filtersElement);
		
		[
			_createImageHoverTextButton(i('DownArrow2'),i('DownArrowHover'),
				'sort-online-descending-button', model.sortOnlineDescending, disposes, 'online'),
			_createImageHoverTextButton(i('UpArrow2'),i('UpArrowHover'),
				'sort-online-ascending-button', model.sortOnlineAscending, disposes, 'online'),
			_createImageHoverTextButton(i('DownArrow2'),i('DownArrowHover'),
				'sort-username-descending-button', model.sortUsernameDescending, disposes, 'username'),
			_createImageHoverTextButton(i('UpArrow2'),i('UpArrowHover'),
				'sort-username-ascending-button', model.sortUsernameAscending, disposes, 'username')
		].forEach(e=>{
			this._filtersElement.appendChild(e);
		});
		this._element.appendChild(spinner1());
		this._entriesElement = E.div('entries');
		this._scroller = new Scroller({childElement:this._entriesElement});
		this._element.appendChild(this._scroller.element);
		PropertyBindingFactory.standard(this, model, 'loading', 
			(loading)=>_addElseRemoveClass(loading, 'loading', this._element));
		PropertyBindingFactory.standard(this, model.filters, 'compares', this._comparesChanged);
		
	}
	get element(){
		return this._element;
	}
	_handleGotUsers({users}){
		users.forEach(u=>{
			const user = new UserSnapshot({model:u, hasOnlineStatus:true});
			this._entriesElement.appendChild(
				user.element
			);
			this._currentUsers.push(user);
		});
		this._scroller.resize();
	}
	_handleAddUser({user, append, index}){
		user = new UserSnapshot({model:user, hasOnlineStatus:true});
		this._addUserView(user, append, index);
		this._scroller.resize();
	}
	_addUserView(user, append, index){
		if(append){
			this._currentUsers.push(user);
			this._entriesElement.appendChild(user.element);
			return;
		}
		this._currentUsers.splice(index, 0, user);
		this._entriesElement.insertBefore(user.element, this._entriesElement.childNodes[index]);
	}
	_handleRemoveUser({user, index}){
		const u = this._currentUsers.splice(index, 1)[0];
		if(!isNullOrUndefined(u)){
			u.dispose();
		}
		else{
			console.error(new Error('Something went very wrong'));
		}
		this._entriesElement.removeChild(u.element);
	}
	_handleRepositionUser({user, append, oldIndex, newIndex}){
		const view = this._currentUsers.splice(oldIndex, 1)[0];
		this._entriesElement.removeChild(view.element);
		this._addUserView(view, append, newIndex);
	}
	_comparesChanged(value){
		this._currentCompareCssClasses?.forEach(c=>{
			this._element.classList.remove(c);
		});
		this._currentCompareCssClasses = [];
		let first = true;
		value.forEach(c=>{
			const cssClass = SortType.getCssClass(c.sortType)+(c.ascendingElseDescending?'-ascending':'-descending');
			if(first){
				const firstCssClass = 'first-'+cssClass;
				this._element.classList.add(firstCssClass);
				this._currentCompareCssClasses.push(firstCssClass);
				first = false;
			}
			this._element.classList.add(cssClass);
			
			
			
			this._currentCompareCssClasses.push(cssClass);
		});
	}
	_handleSortedUsers({users}){
		const mapUserIdToView = new Map();
		this._currentUsers.forEach(v=>{
			mapUserIdToView.set(v.userId, v);
			this._entriesElement.removeChild(v.element);
		});
		this._currentUsers = [];
		users.forEach(m=>{
			const view = mapUserIdToView.get(m.userId);
			this._currentUsers.push(view);
			this._entriesElement.appendChild(view.element);
		});
		
	}
	//CHECKED DISPOSE
	dispose(){
		this._disposes.forEach(d=>d());
		this._model.removeEventListener('gotUsers', this._handleGotUsers);
		this._model.removeEventListener('addUser', this._handleAddUser);
		this._model.removeEventListener('removeUser', this._handleRemoveUser);
		this._currentUsers.forEach(u=>{
			u.dispose();
			this._entriesElement.removeChild(u.element);
		});
		this._currentUsers = [];//just incase
		this._scroller.dispose();
	}
}