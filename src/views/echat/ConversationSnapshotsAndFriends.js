import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import VerticalMenu from '../../tippler_ui/VerticalMenu';
import ConversationSnapshots from './ConversationSnapshots';
import Friends from './Friends';
import ConversationSnapshotsAndFriendsActiveMenuItem from '../../enums/ConversationSnapshotsAndFriendsActiveMenuItem';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import tabButton from './tabButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import AssociateEntries from '../users/AssociateEntries';
import AssociateEntryType from '../../enums/AssociateEntryType';
import PmsAssociateEntry from './PmsAssociateEntry';
import './ConversationSnapshotsAndFriends.scss';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
export default class ConversationSnapshotsAndFriends{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		const disposes = (this._disposes = []);
		this._activeMenuItemChanged = this._activeMenuItemChanged.bind(this);
		this._element = E.div('conversation-snapshots-and-friends');
		const tabsElement = E.div('tabs');
		this._element.appendChild(tabsElement);
		this._buttonConversationSnapshots = tabButton(
				i('MessageHorizontal'), i('MessageHorizontalHover'), 
				['button-conversation-snapshots', 'tab-button'], 
				()=>model.activeMenuItem = ConversationSnapshotsAndFriendsActiveMenuItem.ConversationSnapshots,
				disposes, 'Messages', true
		);
		tabsElement.appendChild(this._buttonConversationSnapshots);
		this._buttonFriends = tabButton(
				i('Associates'), i('AssociatesHover'),
				['button-friends', 'tab-button'],  
				()=>model.activeMenuItem = ConversationSnapshotsAndFriendsActiveMenuItem.Friends,
				disposes, 'Friends', true
		);
		tabsElement.appendChild(this._buttonFriends);
		this._conversationSnapshots = new ConversationSnapshots({model:model.conversationSnapshots});
		this._element.appendChild(this._conversationSnapshots.element);
		this._associateEntries = new AssociateEntries({
			model:model.associates, 
			propertyNameEntries:'myAssociates',
			associateEntryType:AssociateEntryType.MyAssociates, 
			EntryClass:PmsAssociateEntry,
			uneditable:true});
		this._associateEntries.element.classList.add('friends');
		this._element.appendChild(this._associateEntries.element);
		PropertyBindingFactory.standard(this, model, 'activeMenuItem', this._activeMenuItemChanged);
		this._widthCssUpdater = new WidthCssUpdater({
			element:this._element,
			disposes, 
			minWidths:[300], widthProfile:'conversation-snapshots-and-friends'
		});
	}
	get element(){
		return this._element;
	}
	_activeMenuItemChanged(value){
		if(this._currentActiveMenuItemClassName){
			this._element.classList.remove(this._currentActiveMenuItemClassName);
			this._currentActiveButton.classList.remove('active');
		}
		if(isNullOrUndefined(value)){
			this._currentActiveMenuItemClassName = null;
			this._currentActiveButton = null;
			return;
		}
		this._currentActiveMenuItemClassName = ConversationSnapshotsAndFriendsActiveMenuItem.getClassName(value);
		this._element.classList.add(this._currentActiveMenuItemClassName);
		switch(value){
			case ConversationSnapshotsAndFriendsActiveMenuItem.ConversationSnapshots:
				this._currentActiveButton = this._buttonConversationSnapshots;
				break;
			case ConversationSnapshotsAndFriendsActiveMenuItem.Friends:
				this._currentActiveButton = this._buttonFriends;
				this._associateEntries.resize();
				console.log('did resize');
				break;
			default:
				return;
		}
		this._currentActiveButton.classList.add('active');
	}
	dispose(){
		this._disposes.forEach(d=>d());
		this.myBindings?.dispose();
		this._conversationSnapshots?.dispose();
	}
}