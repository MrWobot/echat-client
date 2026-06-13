import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import ClickedOffManager from '../../ui_core/ClickedOffManager';
import isNullOrUndefined  from '../../core/isNullOrUndefined';
import './UserPopupMenu.css';
import simpleOnlineIndicator from '../../components/simpleOnlineIndicator';
import MultimediaTokenHelper from '../../multimedia/MultimediaTokenHelper';
import MultimediaSubType from '../../enums/MultimediaSubType';
import FriendshipStatus from '../../enums/FriendshipStatus';
import Avatar from '../../components/Avatar';
import GenericPopupMenu from '../../components/GenericPopupMenu';
export default class UserPopupMenu extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'user-popup-menu',
			title:'?', 
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:false
		});
		this._model = model;
		const disposes =[];
		this._disposes = disposes;
		this._userChanged = this._userChanged.bind(this);
		this._positionChanged = this._positionChanged.bind(this);
		this._visibleUserPopupMenuChanged = this._visibleUserPopupMenuChanged.bind(this);
		this._updateFields = this._updateFields.bind(this);
		this._handleIsIgnoredChanged = this._handleIsIgnoredChanged.bind(this);
		this._handleShow = this._handleShow.bind(this);
		this.dispose = this.dispose.bind(this);
		this._hide = this._hide.bind(this);
		this._avatar = new Avatar({userProfileSummary:model.user, multimediaSubType:MultimediaSubType.FullSizePicture});
		this._rightElement = E.div('right');
		this._leftElement = E.div('left');
		//this._onlineElement = simpleOnlineIndicator();
		this._leftElement.appendChild(this._avatar.element);
		this._avatar.element.addEventListener('click', model.clickedAvatar);
		this._innerElement.appendChild(this._leftElement);
		this._innerElement.appendChild(this._rightElement);
		const createButton = (imgSrc, imgHover, className, methodName, text)=>{
			let method = model[methodName];
			const callback = ()=>{
				this._propertyBindingVisible.set(false);
				method();
			};
			const button = _createImageHoverTextButton(
				imgSrc, imgHover, className, callback, disposes, text, true);
			button.classList.add('option-button');
			return button;
		};
		const buttons = [
			createButton(i('Pms'), i('PmsHover'), 'button-pm', 'pm', 'Private Chat'),
			createButton(i('AddAssociate'), i('AddAssociateHover'), 'button-add-friend', 'addFriend', 'Add Friend'),
			createButton(i('RemoveAssociate'), i('RemoveAssociateHover'), 'button-remove-friend', 'removeFriend', 'Unfriend'),
			createButton(i('PendingAssociate'), i('PendingAssociateHover'), 'button-alter-friend', 'alterFriend', 'Pending friendship'),
			createButton(i('Unblock'), i('UnblockHover'), 'button-unignore', 'unignore', 'Unblock'),
			createButton(i('Block'), i('BlockHover'), 'button-ignore', 'ignore', 'Block'),
			createButton(i('Gear'), i('GearHover'), 'button-account-options', 'showAccountOptions', 'Account Options'),
			createButton(i('NameBadge'), i('NameBadgeHover'), 'button-register', 'register', 'Register'),
			createButton(i('Profile'), i('ProfileHover'), 'button-my-profile', 'showMyProfileEditor', 'My Profile'),
			createButton(i('Profile'), i('ProfileHover'), 'button-profile', 'showProfile', 'Profile'),
			createButton(i('Leave'), i('LeaveHover'), 'button-log-out', 'logOut', 'Log Out'),
			createButton(i('BanUser'), i('BanUserHover'), 'button-ban', 'ban', 'Ban'),
			createButton(i('Unban'), i('UnbanHover'), 'button-unban', 'unban', 'Unban'),
			createButton(i('Alert'), i('AlertHover'), 'button-report', 'report', 'Report'),
			createButton(i('Wall'), i('WallHover'), 'button-wall', 'showWall', 'Wall'),
		];
		buttons.forEach(b=>this._rightElement.appendChild(b));
		PropertyBindingFactory.standard(this, model, 'user', this._userChanged);
		PropertyBindingFactory.standard(this, model, 'position', this._positionChanged);
		this._propertyBindingVisible = PropertyBindingFactory.standard(this, model, 'visible', this._visibleUserPopupMenuChanged);
		model.addEventListener('show', this._handleShow);
	}
	_userChanged(value){
		if(this._currentBindingIsIgnored){
			this._currentBindingIsIgnored.dispose();
		}
		if(isNullOrUndefined(value)){
			this._currentUser = null;
			this._currentBindingIsIgnored = null;
			this._avatar.userProfileSummary = null;
			return;
		}
		this._currentUser = value;
		this._currentBindingIsIgnored = PropertyBindingFactory.standard(
			this, value, 'isIgnored', this._handleIsIgnoredChanged);
		this._avatar.userProfileSummary = value;
	}
	_positionChanged(position){
		if(!position)return;
		let [l,t] = position;
		const pageHeight = document.documentElement.offsetHeight;
		const pageWidth = document.documentElement.offsetWidth;
		if(this._element.offsetHeight + t > pageHeight)
			t = pageHeight - this._element.offsetHeight;
		if(this._element.offsetWidth + l > pageWidth)
			l = pageWidth - this._element.offsetWidth;
		this._element.style.left=`${l}px`;
		this._element.style.top=`${t}px`;
	}
	_visibleUserPopupMenuChanged(value){
		if(value){
			const currentUser = this._currentUser;
			if(this._cancelCurrentUpdateFields)
				this._cancelCurrentUpdateFields();
			if(currentUser.loaded){
				this._updateFields(currentUser);
				return;
			}
			let cancelledLoad = false;
			this._cancelCurrentUpdateFields = ()=>cancelledLoad = true;
			currentUser.whenLoaded().then(()=>{
				if(cancelledLoad)return;
				this._updateFields(currentUser);
			}).catch(console.error);
		}
	}
	_hide(){
		this._propertyBindingVisible.set(false);
	}
	_updateFields(user){
		const {username}=user
		this._titleElement.textContent = username;
		_addElseRemoveClass(user.isMe, 'is-me', this._element);
		_addElseRemoveClass(!user.isMe, 'is-not-me', this._element);
		_addElseRemoveClass(user.isOnline, 'is-online', this._element);
		_addElseRemoveClass(user.isGuest, 'is-guest', this._element);
		const friendshipStatus = user.getFriendshipStatus();
		const isFriend = (friendshipStatus&FriendshipStatus.Friends)>0;
		if(isFriend){
			this._element.classList.add('is-friend');
			this._element.classList.remove('is-not-friend');
		}
		else{
			this._element.classList.remove('is-friend');
			this._element.classList.add('is-not-friend');
		}
		const isFriendPending = (friendshipStatus&(FriendshipStatus.PendingSent|FriendshipStatus.PendingReceived))>0;
		_addElseRemoveClass(isFriendPending, 'is-pending-friend', this._element);
	}
	get element(){
		return this._element;
	}
	_handleIsIgnoredChanged(value){
		_addElseRemoveClass(value, 'is-ignored', this._element);
		_addElseRemoveClass(!value, 'is-not-ignored', this._element);
	}
	_handleShow(){
		_addElseRemoveClass(this._model.hasBanUnban, 'has-ban-unban', this._element);
		if(this._model.isBanned){
			this._element.classList.add('is-banned');
			this._element.classList.remove('is-not-banned');
		}
		else{
			this._element.classList.remove('is-banned');
			this._element.classList.add('is-not-banned');
		}
	}
	dispose(){
		this._avatar.dispose();
		this._currentBindingIsIgnored?.dispose();
		this._disposes.forEach(d=>d());
		this.myBindings.dispose();
	}
}