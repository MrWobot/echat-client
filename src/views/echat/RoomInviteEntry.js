import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _createAvatar from '../../components/_createAvatar';
import InvitesShowing from '../../enums/InvitesShowing';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import './RoomInviteEntry.scss';
export default class RoomInviteEntry{
	constructor({model, showing}){
		const element = (this._element = E.div('room-invite-entry'));
		const disposes = (this._disposes = []);
		const mainElement = E.div('main');
		
		const roomAvatarElement = _createAvatar(model.roomSummary, disposes);
		roomAvatarElement.classList.add('room-avatar');
		const roomInfoElement = E.div('room-info');
		const roomNameElement = E.div('room-name');
		const bottomRowElement = E.div('bottom-row');
		const nUsersElement = E.div('n-users');
		const responseButtonsElement = E.div('response-buttons');
		mainElement.appendChild(roomAvatarElement);
		mainElement.appendChild(roomInfoElement);
		roomInfoElement.appendChild(roomNameElement);
		roomInfoElement.appendChild(bottomRowElement);
		bottomRowElement.appendChild(nUsersElement);
		bottomRowElement.appendChild(responseButtonsElement);
		
		const invitedByElement = E.div('invited-by');
		const userAvatarElement = _createAvatar(model.userProfileSummary, disposes);
		userAvatarElement.classList.add('user-avatar');
		const sentAtElement = E.span('sent-at');
		const usernameElement = E.span('username');
		const textElement = E.span('text');
		invitedByElement.appendChild(userAvatarElement);
		invitedByElement.appendChild(textElement);
		invitedByElement.appendChild(usernameElement);
		
		element.appendChild(invitedByElement);
		element.appendChild(mainElement);
		
		model.roomSummary.whenLoaded().then(()=>{
			const {name, mainPicture}=model.roomSummary;
			roomNameElement.textContent = name;
			if(mainPicture){
				roomAvatarElement.classList.add('has-avatar');
			}
		}).catch(console.error);
		model.userProfileSummary.whenLoaded().then(()=>{
			const {username, mainPicture}=model.userProfileSummary;
			usernameElement.textContent = username;
			if(mainPicture){
				userAvatarElement.classList.add('has-avatar');
			}
		}).catch(console.error);
		let buttons;
		switch(model.showing){
			case InvitesShowing.ReceivedInvites:
				textElement.textContent = 'from';
				buttons = [
					_createImageHoverButton(i('Cross3'), 
						i('Cross'), 'reject', model.rejectInvite, disposes),
					_createImageHoverButton(i('Tick2'), 
						i('Tick'), 'accept', model.acceptInvite, disposes)
				];
				break;
			case InvitesShowing.SentInvites:
				textElement.textContent = 'to';
				buttons = [
					_createImageHoverButton(i('Cross3'), 
						i('Cross'), 'cancel', model.cancelInvite, disposes),
				];
				break;
		}
		buttons?.forEach(b=>responseButtonsElement.appendChild(b));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}