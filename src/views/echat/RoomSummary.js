import E from '../../ui_core/E';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import _createAvatar from '../../components/_createAvatar';
import './RoomSummary.scss';
export default class RoomSummary{
	constructor({model}){
		this.dispose = this.dispose.bind(this);
		const disposes = (this._disposes = []);
		this._element = E.div('room-summary');
		const avatarElement = _createAvatar(model, disposes);
		const rhsElement = E.div('rhs');
		const nameElement = E.div('name');
		this._element.appendChild(avatarElement);
		this._element.appendChild(rhsElement);
		const topElement = E.div('top');
		const tagsElement = E.div('tags');
		[topElement, tagsElement]
		.forEach(e=>rhsElement.appendChild(e));
		topElement.appendChild(nameElement);
		
		const nUsers = model.nUsers;
		if(nUsers){
			const nUsersElement = E.span('n-users');
			nUsersElement.textContent=`(${nUsers})`;
			topElement.appendChild(nUsersElement);
		}
		nameElement.textContent = '?';
		model.whenLoaded().then(()=>{
			const {name} = model;
			nameElement.textContent = isNullOrUndefined(name)?'?':name;
			
		}).catch(console.error);
		let {exactMatchTags, partialMatchTags}=model;
		let nMoreTags = 4;
		if(exactMatchTags){
			exactMatchTags = exactMatchTags.splice(0, 4);
			nMoreTags-=exactMatchTags.length;
			exactMatchTags?.forEach(t=>{
				const tagElement = E.div('tag');
				tagElement.textContent = t;
				tagsElement.appendChild(tagElement);
			});
		}
		if(partialMatchTags&&nMoreTags){
			if(exactMatchTags){
				partialMatchTags = partialMatchTags.splice(0, nMoreTags).filter(p=>exactMatchTags.indexOf(p)<0);
			}
			else{
				partialMatchTags = partialMatchTags.splice(0, nMoreTags);
			}
			partialMatchTags?.forEach(t=>{
				const tagElement = E.div('tag');
				tagElement.classList.add('partial');
				tagElement.textContent = t;
				tagsElement.appendChild(tagElement);
			});
		}
		this._element.addEventListener('mousedown', model.clicked);
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._disposes.forEach(d=>d());
	}
}