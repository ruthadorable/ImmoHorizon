import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from '../../../services/message/message.service';
import { Conversation } from '../../../models/conversation.model';



@Component({
  selector: 'app-messages',
  imports: [CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule],
  templateUrl: './messages.component.html',
  styleUrl: './messages.component.css'
})
export class MessagesComponent implements OnInit {

  private messageService = inject(MessageService);
  private router = inject(Router);

  messages: Conversation[] = [];

  isLoading = false;
  hasError = false;

  ngOnInit(): void {
    this.loadMessages();
  }

  loadMessages(): void {
    this.isLoading = true;
    this.hasError = false;

    this.messageService.getMesConversations().subscribe({

      next: (conversations: Conversation[]) => {
        this.messages = conversations ?? [];
        this.isLoading = false;

        console.log('My conversations:', this.messages);
      },

      error: error => {
        console.error('Error loading conversations:', error);

        this.messages = [];
        this.hasError = true;
        this.isLoading = false;
      }

    });
  }

  openItem(section: string, id: number): void {
    if (section === 'message') {
      this.router.navigate(['/profile/messages', id]);
    }
  }

  retry(): void {
    this.loadMessages();
  }
}
