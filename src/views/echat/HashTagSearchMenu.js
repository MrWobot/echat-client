import E from '../../ui_core/E';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import i from '../../ui_core/i';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import TextBox from '../../tippler_ui/TextBox';
import MultiSelect  from '../../tippler_ui/MultiSelect';
import HashTagSearchMenuScopeType from './HashTagSearchMenuScopeType';
import RoomSummary from './RoomSummary';
import HashTagScopeTypes from '../../enums/HashTagScopeTypes';
import HashTagSearchMenuChatRoomMessages from './HashTagSearchMenuChatRoomMessages';
import HashTagSearchChatRoomEntry from './HashTagSearchChatRoomEntry';
import Scroller from '../../components/Scroller';
import './HashTagSearchMenu.scss';
export default class HashTagSearchMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'hash-tag-search-menu',
			title:'Search Hash Tags #',
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		});
		this._innerElement.classList.add('hash-tag-search');
		this.dispose= this.dispose.bind(this);
		const disposes = this._disposes;
		const searchBarElement = E.div('search-bar');
		this._innerElement.appendChild(searchBarElement);
		const prefixElement = E.div('prefix');
		prefixElement.textContent = '#';
		searchBarElement.appendChild(prefixElement);
		const textBoxSearchText = (
			this._textBox = new TextBox({
				className:'search-text',  
				placeholder:'Type here...', 
				propertyName:'searchText', 
				model
			}));
		const multiSelectScopeTypesToSearch = new MultiSelect({model, itemTextName:'text', itemValueName:'value', 
				propertyNameItems:'scopeTypes', propertyNameSelectedValues:'scopeTypesToSearch',
				className:'id-types'});
		[textBoxSearchText, multiSelectScopeTypesToSearch]
			.forEach(c=>{
				disposes.push(c.dispose);
				searchBarElement.appendChild(c.element);
			});
		const clearButton = _createImageHoverButton(
			i('Cross2'), i('Cross3'), 'clear-button', model.clear, disposes, true);
		model.addEventListener('clear', ()=>this._textBox.element.focus());
		searchBarElement.appendChild(clearButton);
		PropertyBindingFactory.standard(this, model, 'clearVisible', (clearVisible)=>{
			_addElseRemoveClass(clearVisible, 'clear-visible', searchBarElement);
		});
		const childrenElement = E.div('children');
		this._scroller = new Scroller({childElement:childrenElement});
		this._innerElement.appendChild(this._scroller.element);
		[
			new HashTagSearchMenuScopeType({
				title:'Chat Room Messages', 
				menuModel:model,
				scopeType:HashTagScopeTypes.ChatRoomMessage,
				model:model.messages, 
				createEntry:(p)=>new HashTagSearchMenuChatRoomMessages({model:p})
			}),
			new HashTagSearchMenuScopeType({
				title:'Chat Rooms',
				menuModel:model,
				scopeType:HashTagScopeTypes.ChatRoom,
				model:model.chatRooms,
				createEntry:(p)=>new HashTagSearchChatRoomEntry({model:p})
			})
		].forEach(c=>{
			disposes.push(c.dispose);
			childrenElement.appendChild(c.element);
		});
	}
	get element(){
		return this._element;
	}
	dispose(){
		super.dispose();
		this._scroller.dispose();
		this.myBindings.dispose();
	}
}